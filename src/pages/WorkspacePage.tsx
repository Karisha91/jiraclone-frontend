import "./WorkspacePage.css";
import { useEffect, useState } from "react";
import {
  createWorkspace,
  deleteWorkspace,
  getWorkspaces,
  type Workspace,
} from "../services/WorkspaceService";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage } from "../services/api";
import { useConfirm } from "../hooks/useConfirm";
import { forgetWorkspace } from "../utils/session";

function WorkspacePage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [workspaceName, setWorkspaceName] = useState("");
  const [description, setDescription] = useState("");

  const [ask, confirmDialog] = useConfirm();

  const handleDelete = async (workspaceId: number) => {
    try {
      await deleteWorkspace(workspaceId);
      setWorkspaces(workspaces.filter((space) => space.id !== workspaceId));
      forgetWorkspace(workspaceId);
      toast.success("Workspace removed!");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!workspaceName || !description) {
      toast.error("Workspace name and description are required");
      return;
    }
    try {
      const data = await createWorkspace(workspaceName, description);
      setWorkspaces([...workspaces, data]);
      toast.success("Workspace created!");
      setWorkspaceName("");
      setDescription("");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  useEffect(() => {
    getWorkspaces().then((data) => {
      setWorkspaces(data);
    }).catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {confirmDialog}
      <div className="workspace-container">
        <div className="workspace-header">
          <h1>Workspace</h1>
          <p>Manage your workspaces</p>
        </div>
        {loading && <p className="workspace-empty">Loading workspaces...</p>}
        {!loading && workspaces.length === 0 && (
          <p className="workspace-empty">No workspaces found. Add one below.</p>
        )}

        <div className="workspace-grid">
          {workspaces.map((workspace) => (
            <div key={workspace.id} className="workspace-card">
              <div className="workspace-card-header">
                <Link to={`/workspace/${workspace.id}/projects`}>
                  {workspace.name}
                </Link>
                <button
                  className="delete-btn"
                  onClick={() => ask({
                    title: `Delete ${workspace.name}?`,
                    text: "Its projects, issues and comments are deleted too. You cannot undo this.",
                    confirmLabel: "Delete workspace",
                    onConfirm: () => handleDelete(workspace.id),
                  })}
                >
                  Delete
                </button>
              </div>
              <div className="workspace-projects">
                {workspace.projects.map((project) => (
                  <div key={project.id} className="list-projects">
                    {project.name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="add-workspace-form">
          <h3>Create your workspace</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Workspace name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit">Create workspace</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default WorkspacePage;
