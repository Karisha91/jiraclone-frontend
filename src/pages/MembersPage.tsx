import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button, Field, LoadingRows, MemberRow, PageHeader } from "../design-system/components";
import { useFrame } from "../components/frame";
import WorkspaceError from "../components/WorkspaceError";
import { useConfirm } from "../hooks/useConfirm";
import { ApiError, errorMessage } from "../services/api";
import { addMemberToWorkspace, removeMember } from "../services/WorkspaceService";

interface AddMemberFormProps {
  workspaceId: number;
  isMember: (username: string) => boolean;
  onAdded: (member: Awaited<ReturnType<typeof addMemberToWorkspace>>) => void;
  onCancel: () => void;
}

function AddMemberForm({ workspaceId, isMember, onAdded, onCancel }: AddMemberFormProps) {
  const [username, setUsername] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const name = username.trim();
    if (busy) return;
    if (!name) return setProblem("Enter a username");
    if (isMember(name)) return setProblem(`${name} is already in this workspace`);
    setBusy(true);
    try {
      onAdded(await addMemberToWorkspace(workspaceId, name));
    } catch (error: unknown) {
      const text = errorMessage(error, {
        403: `${name} already has the most workspaces that the Free plan allows`,
        404: `There is nobody called ${name}`,
      });
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) setProblem(text);
      else toast.error(text);
      setBusy(false);
    }
  };

  return (
    <form className="jc-box jc-createform" aria-label="Add member" noValidate onSubmit={submit} onKeyDown={(event) => event.key === "Escape" && onCancel()}>
      <Field
        label="Username"
        autoFocus
        required
        maxLength={255}
        hint="They need an account first"
        value={username}
        onChange={(value) => { setUsername(value); setProblem(""); }}
        error={problem || undefined}
      />
      <span className="jc-createform__actions">
        <Button variant="quiet" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy}>Add to workspace</Button>
      </span>
    </form>
  );
}

function MembersPage() {
  const workspaceId = Number(useParams<{ workspaceId: string }>().workspaceId);
  const { workspace, people, isOwner, error, reload, change } = useFrame();
  const [adding, setAdding] = useState(false);
  const [ask, confirmDialog] = useConfirm();

  const remove = async (username: string) => {
    try {
      await removeMember(workspaceId, username);
      change((current) => ({ ...current, members: current.members.filter((member) => member.username !== username) }));
      toast.success(`${username} removed`);
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      {confirmDialog}
      <PageHeader title="Members" actions={isOwner && <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>Add member</Button>} />
      {workspace ? (
        <div className="jc-members">
          {adding && isOwner && (
            <AddMemberForm
              workspaceId={workspaceId}
              isMember={(username) => people.some((person) => person.username === username)}
              onAdded={(member) => {
                change((current) => ({ ...current, members: [...current.members, member] }));
                setAdding(false);
                toast.success(`${member.username} added`);
              }}
              onCancel={() => setAdding(false)}
            />
          )}
          <div>
            {people.map(({ id, username, avatarUrl }) => (
              <MemberRow
                key={id}
                username={username}
                avatarUrl={avatarUrl}
                role={id === workspace.owner.id ? "Owner" : "Member"}
                href={`/profile/${id}`}
                onRemove={
                  isOwner && id !== workspace.owner.id
                    ? () =>
                        ask({
                          title: `Remove ${username}?`,
                          text: "They can no longer open this workspace.",
                          confirmLabel: "Remove member",
                          onConfirm: () => remove(username),
                        })
                    : undefined
                }
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <WorkspaceError error={error} what="the members" onRetry={reload} />
      ) : (
        <div className="jc-members"><LoadingRows /></div>
      )}
    </>
  );
}

export default MembersPage;
