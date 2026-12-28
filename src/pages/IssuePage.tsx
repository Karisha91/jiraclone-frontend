import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AssigneeSelect, Avatar, Button, DetailsPanel, EmptyState, Field, LoadingRows, PageHeader, PRIORITIES, PRIORITY_LABEL,
  PriorityBars, Select, StatusMark, STATUS_LABEL, STATUSES,
} from "../design-system/components";
import { useFrame } from "../components/frame";
import { useLoad } from "../hooks/useLoad";
import { ApiError, errorMessage } from "../services/api";
import { assignDeveloperToIssue, getIssueById, updateIssue, type Issue, type Priority, type Status } from "../services/IssueService";
import { saveWorkspaceId } from "../utils/session";
import CommentSection from "./CommentSection";

type Draft = Pick<Issue, "title" | "description">;

function IssuePage() {
  const id = Number(useParams<{ id: string }>().id);
  const { people, showProject } = useFrame();
  const { data: issue, error, retry, setData } = useLoad(useCallback(() => getIssueById(id), [id]));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());

  const workspaceId = issue?.workspaceId;
  const projectId = issue?.projectId;
  useEffect(() => {
    if (!workspaceId || !projectId) return;
    saveWorkspaceId(workspaceId);
    showProject({ path: `/issues/${id}`, projectId });
  }, [id, workspaceId, projectId, showProject]);

  if (!issue) {
    const missing = error instanceof ApiError && error.status === 404;
    return (
      <>
        <PageHeader title={`#${id}`} />
        {missing ? (
          <EmptyState text="This issue does not exist, or you cannot open it" />
        ) : error ? (
          <EmptyState text="Could not load the issue" action={<Button onClick={retry}>Try again</Button>} />
        ) : (
          <div className="jc-issue"><LoadingRows /></div>
        )}
      </>
    );
  }

  /**
   * Shows the change at once, and takes it back if the server refuses. The API wants all four values together,
   * so one save waits for the one before it. Otherwise the older one could win.
   */
  const save = (change: Partial<Draft & Pick<Issue, "status" | "priority">>): Promise<boolean> => {
    const next = { ...issue, ...change };
    setData((current) => ({ ...current, ...change }));
    const result = lastSave.current.then(async () => {
      try {
        const { title, description, status, priority } = await updateIssue(next.title, next.description ?? "", next.status, next.priority, id);
        setData((current) => ({ ...current, title, description, status, priority }));
        return true;
      } catch (error: unknown) {
        const before = Object.fromEntries(Object.keys(change).map((key) => [key, issue[key as keyof Issue]]));
        setData((current) => ({ ...current, ...before }));
        toast.error(errorMessage(error));
        return false;
      }
    });
    lastSave.current = result;
    return result;
  };

  const assign = async (personId: number) => {
    const before = { assigneeUsername: issue.assigneeUsername, assigneeAvatarUrl: issue.assigneeAvatarUrl };
    const person = people.find((p) => p.id === personId);
    setData((current) => ({ ...current, assigneeUsername: person?.username ?? null, assigneeAvatarUrl: person?.avatarUrl }));
    try {
      await assignDeveloperToIssue(id, personId);
    } catch (error: unknown) {
      setData((current) => ({ ...current, ...before }));
      toast.error(errorMessage(error));
    }
  };

  const saveDraft = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft?.title.trim()) return;
    setBusy(true);
    const saved = await save({ title: draft.title.trim(), description: draft.description.trim() });
    setBusy(false);
    if (!saved) return; // what was typed stays in the fields
    setDraft(null);
    toast.success("Issue saved");
  };

  return (
    <>
      <PageHeader
        title={`#${issue.id}`}
        parent={{ label: issue.projectName, href: `/workspace/${issue.workspaceId}/projects/${issue.projectId}/issues` }}
        actions={!draft && <Button onClick={() => setDraft({ title: issue.title, description: issue.description ?? "" })}>Edit issue</Button>}
      />
      <div className="jc-issue">
        <div className="jc-issue__main">
          {draft ? (
            <form className="jc-issue__edit" onSubmit={saveDraft} onKeyDown={(e) => e.key === "Escape" && setDraft(null)}>
              <Field label="Title" required autoFocus maxLength={255} value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
              <Field label="Description" rows={6} maxLength={2000} value={draft.description} onChange={(description) => setDraft({ ...draft, description })} />
              <div className="jc-issue__actions">
                <Button variant="quiet" onClick={() => setDraft(null)}>Cancel</Button>
                <Button type="submit" variant="primary" disabled={busy || !draft.title.trim()}>Save changes</Button>
              </div>
            </form>
          ) : (
            <header>
              <h2>{issue.title}</h2>
              {issue.description && <p>{issue.description}</p>}
            </header>
          )}
          <CommentSection key={id} issueId={id} />
        </div>
        <DetailsPanel
          rows={[
            {
              label: "Status",
              value: (
                <Select
                  label="Status"
                  value={issue.status}
                  mark={<StatusMark status={issue.status} />}
                  onChange={(value) => save({ status: value as Status })}
                  options={STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] }))}
                />
              ),
            },
            {
              label: "Priority",
              value: (
                <Select
                  label="Priority"
                  value={issue.priority}
                  mark={<PriorityBars priority={issue.priority} />}
                  onChange={(value) => save({ priority: value as Priority })}
                  options={PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))}
                />
              ),
            },
            { label: "Assignee", value: <AssigneeSelect label="Assignee" issue={issue} people={people} avatarSize={18} onAssign={assign} /> },
            {
              label: "Reporter",
              value: issue.reporterUsername ? (
                <span className="jc-person"><Avatar name={issue.reporterUsername} src={issue.reporterAvatarUrl} size={18} />{issue.reporterUsername}</span>
              ) : (
                <span className="jc-person">Deleted user</span>
              ),
            },
          ]}
        />
      </div>
    </>
  );
}

export default IssuePage;
