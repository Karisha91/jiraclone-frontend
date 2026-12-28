import { useState } from "react";
import toast from "react-hot-toast";
import { Button, CreateForm, EmptyState, LoadingRows, PageHeader, WorkspaceCard, type NewItem } from "../design-system/components";
import { peopleOf } from "../components/frame";
import { useLoad } from "../hooks/useLoad";
import { errorMessage } from "../services/api";
import { createWorkspace, getWorkspaces } from "../services/WorkspaceService";

function WorkspacePage() {
  const { data: workspaces, error, retry, setData } = useLoad(getWorkspaces);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const create = async ({ name, description }: NewItem) => {
    setBusy(true);
    try {
      const created = await createWorkspace(name, description);
      setData((list) => [...list, created]);
      setAdding(false);
      toast.success("Workspace created");
    } catch (error: unknown) {
      toast.error(errorMessage(error)); // such as the limit of the Free plan
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Workspaces"
        actions={workspaces && <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>New workspace</Button>}
      />
      {workspaces ? (
        workspaces.length === 0 && !adding ? (
          <EmptyState text="No workspaces yet" />
        ) : (
          <div className="jc-projects">
            {adding && <CreateForm what="workspace" needsDescription maxDescription={255} busy={busy} onCreate={create} onCancel={() => setAdding(false)} />}
            {[...workspaces].sort((a, b) => a.id - b.id).map((workspace) => (
              <WorkspaceCard
                key={workspace.id}
                name={workspace.name}
                description={workspace.description}
                href={`/workspace/${workspace.id}/dashboard`}
                members={peopleOf(workspace).length}
              />
            ))}
          </div>
        )
      ) : error ? (
        <EmptyState text="Could not load your workspaces" action={<Button onClick={retry}>Try again</Button>} />
      ) : (
        <div className="jc-projects"><LoadingRows rows={2} shape="card" /></div>
      )}
    </>
  );
}

export default WorkspacePage;
