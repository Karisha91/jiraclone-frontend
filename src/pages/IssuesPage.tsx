import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Button, EmptyState, IssueForm, IssueTable, LoadingRows, Pagination, Select, StatusMark, STATUS_LABEL, STATUSES,
  type NewIssue, type Status,
} from "../design-system/components";
import { useFrame } from "../components/frame";
import IssuesFrame from "../components/IssuesFrame";
import { useConfirm } from "../hooks/useConfirm";
import { useIssueFilters } from "../hooks/useIssueFilters";
import { useLoad } from "../hooks/useLoad";
import { errorMessage } from "../services/api";
import { assignDeveloperToIssue, createIssue, deleteIssue, getIssuesByProjectId } from "../services/IssueService";
import "./IssuesPage.css";

const PAGE_SIZE = 10;

function IssuesPage() {
  const projectId = Number(useParams<{ id: string }>().id);
  const { people, isManager } = useFrame();
  const { status, priority, mine, page, change } = useIssueFilters();
  const filtered = Boolean(status || priority || mine);
  const [ask, confirmDialog] = useConfirm();
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  // The API filters, because only one page of issues is loaded here
  const { data, error, reload, retry, setData } = useLoad(
    useCallback(() => getIssuesByProjectId(projectId, page, PAGE_SIZE, { status, priority, mine }), [projectId, page, status, priority, mine]),
  );
  const { data: counts, reload: reloadCounts } = useLoad(
    useCallback(async () => {
      const [all, done] = await Promise.all([
        getIssuesByProjectId(projectId, 0, 1),
        getIssuesByProjectId(projectId, 0, 1, { status: "DONE" }),
      ]);
      return { total: all.totalElements, done: done.totalElements };
    }, [projectId]),
  );

  // The last issue of the last page was deleted, or the address has a page that does not exist
  const lastPage = data ? Math.max(0, data.totalPages - 1) : page;
  useEffect(() => {
    if (page > lastPage) change({ page: lastPage });
  });

  const create = async (issue: NewIssue) => {
    setBusy(true);
    try {
      await createIssue(issue.title, issue.description, issue.status, issue.priority, projectId);
      toast.success("Issue created");
      setAdding(false);
      // The newest issue is the last one, and a filter could hide it
      if (counts) change({ status: undefined, priority: undefined, mine: false, page: Math.floor(counts.total / PAGE_SIZE) });
      reload();
      reloadCounts();
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const assign = async (issueId: number, personId: number) => {
    try {
      const saved = await assignDeveloperToIssue(issueId, personId);
      setData((current) => ({ ...current, content: current.content.map((issue) => (issue.id === issueId ? saved : issue)) }));
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  const remove = async (issueId: number) => {
    try {
      await deleteIssue(issueId);
      toast.success("Issue deleted");
      setData((current) => ({ ...current, content: current.content.filter((issue) => issue.id !== issueId) }));
      reload();
      reloadCounts();
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <IssuesFrame
      view="issues"
      counts={counts}
      onNew={() => setAdding(true)}
      filters={
        <Select
          label="Status"
          value={status ?? ""}
          mark={status && <StatusMark status={status} />}
          onChange={(value) => change({ status: (value || undefined) as Status | undefined })}
          options={[{ value: "", label: "Any status" }, ...STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] }))]}
        />
      }
    >
      {confirmDialog}
      <div className="issues">
        {adding && <IssueForm busy={busy} onCreate={create} onCancel={() => setAdding(false)} />}
        {data ? (
          data.content.length === 0 && !filtered ? (
            <EmptyState text="No issues yet" />
          ) : (
            <IssueTable
              issues={data.content}
              hrefFor={(issue) => `/issues/${issue.id}`}
              people={people}
              onAssign={(issue, personId) => assign(issue.id, personId)}
              onDelete={
                isManager
                  ? (issue) =>
                      ask({
                        title: `Delete ${issue.title}?`,
                        text: "Its comments are deleted too. You cannot undo this.",
                        confirmLabel: "Delete issue",
                        onConfirm: () => remove(issue.id),
                      })
                  : undefined
              }
            />
          )
        ) : error ? (
          <EmptyState text="Could not load the issues" action={<Button onClick={retry}>Try again</Button>} />
        ) : (
          <LoadingRows rows={5} />
        )}
        {data && <Pagination page={page} totalPages={data.totalPages} onPage={(next) => change({ page: next })} />}
      </div>
    </IssuesFrame>
  );
}

export default IssuesPage;
