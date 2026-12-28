import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button, EmptyState, Field, LoadingRows, PageHeader } from "../design-system/components";
import { useFrame } from "../components/frame";
import WorkspaceError from "../components/WorkspaceError";
import { useConfirm } from "../hooks/useConfirm";
import { useLoad } from "../hooks/useLoad";
import { getMyAccount, type Account } from "../services/AccountService";
import { errorMessage } from "../services/api";
import { createCheckoutSession } from "../services/CheckoutService";
import { deleteWorkspace, updateWorkspace, type Workspace } from "../services/WorkspaceService";
import { forgetWorkspace } from "../utils/session";

const PLAN: Record<Account["subscriptionStatus"], string> = {
  FREE: "You are on the Free plan, with up to 3 workspaces.",
  PREMIUM: "You have Premium, with as many workspaces as you want.",
  EXPIRED: "Your Premium has ended. You are on the Free plan, with up to 3 workspaces.",
};

function WorkspaceForm({ workspace, onSaved }: { workspace: Workspace; onSaved: (saved: Workspace) => void }) {
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (busy || !name.trim() || !description.trim()) return;
    setBusy(true);
    try {
      onSaved(await updateWorkspace(workspace.id, name.trim(), description.trim()));
      toast.success("Changes saved");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="jc-form" aria-label="Workspace" noValidate onSubmit={save}>
      <Field label="Name" required maxLength={100} value={name} onChange={setName} error={tried && !name.trim() ? "Enter a name" : undefined} />
      <Field label="Description" required rows={3} maxLength={255} value={description} onChange={setDescription} error={tried && !description.trim() ? "Enter a description" : undefined} />
      <Button type="submit" variant="primary" disabled={busy}>Save changes</Button>
    </form>
  );
}

function Plan() {
  const { data: account, error, retry } = useLoad(getMyAccount);
  const [busy, setBusy] = useState(false);

  const upgrade = async () => {
    setBusy(true);
    try {
      window.location.assign(await createCheckoutSession());
    } catch (error: unknown) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  if (error) return <EmptyState text="Could not load your plan" action={<Button onClick={retry}>Try again</Button>} />;
  if (!account) return <LoadingRows rows={1} />;
  return (
    <>
      <p>{PLAN[account.subscriptionStatus]}</p>
      {account.subscriptionStatus !== "PREMIUM" && <Button icon="crown" disabled={busy} onClick={upgrade}>Upgrade to Premium</Button>}
    </>
  );
}

function SettingsPage() {
  const { workspace, isOwner, error, reload, change } = useFrame();
  const [ask, confirmDialog] = useConfirm();
  const navigate = useNavigate();

  const remove = async (id: number) => {
    try {
      await deleteWorkspace(id);
      toast.success("Workspace deleted");
      navigate("/workspace");
      forgetWorkspace(id);
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      {confirmDialog}
      <PageHeader title="Settings" />
      {workspace ? (
        <div className="jc-narrow">
          <section className="jc-section">
            <h2>Workspace</h2>
            {isOwner ? (
              <WorkspaceForm key={workspace.id} workspace={workspace} onSaved={(saved) => change(() => saved)} />
            ) : (
              <>
                <p><strong>{workspace.name}</strong><br />{workspace.description}</p>
                <p>Only the owner, {workspace.owner.username}, can change this.</p>
              </>
            )}
          </section>
          <section className="jc-section">
            <h2>Your plan</h2>
            <Plan />
          </section>
          {isOwner && (
            <section className="jc-section">
              <h2>Delete workspace</h2>
              <p>Its projects, issues and comments are deleted too, for every member.</p>
              <Button
                icon="trash"
                onClick={() => ask({
                  title: `Delete ${workspace.name}?`,
                  text: "Its projects, issues and comments are deleted too. You cannot undo this.",
                  confirmLabel: "Delete workspace",
                  onConfirm: () => remove(workspace.id),
                })}
              >
                Delete this workspace
              </Button>
            </section>
          )}
        </div>
      ) : error ? (
        <WorkspaceError error={error} what="the settings" onRetry={reload} />
      ) : (
        <div className="jc-narrow"><LoadingRows rows={4} /></div>
      )}
    </>
  );
}

export default SettingsPage;
