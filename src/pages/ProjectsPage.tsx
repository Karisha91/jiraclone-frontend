import { useCallback, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button, CreateForm, EmptyState, LoadingRows, PageHeader, ProjectCard, type NewItem } from "../design-system/components";
import { useFrame } from "../components/frame";
import WorkspaceError from "../components/WorkspaceError";
import { useConfirm } from "../hooks/useConfirm";
import { useLoad } from "../hooks/useLoad";
import { errorMessage } from "../services/api";
import { createProject, deleteProject, getAllProjectsByWorkspaceId, type Project } from "../services/ProjectService";

const newestTitles = (project: Project) => [...project.issues].sort((a, b) => b.id - a.id).map((issue) => issue.title);

function ProjectsPage() {
  const workspaceId = Number(useParams<{ workspaceId: string }>().workspaceId);
  const { isManager } = useFrame();
  const { data: projects, error, retry, setData } = useLoad(useCallback(() => getAllProjectsByWorkspaceId(workspaceId), [workspaceId]));
  const [ask, confirmDialog] = useConfirm();
  // New project on the dashboard opens this page with the form
  const [adding, setAdding] = useState(useLocation().state?.newProject === true);
  const [busy, setBusy] = useState(false);

  const create = async ({ name, description }: NewItem) => {
    setBusy(true);
    try {
      const created = await createProject(name, description, workspaceId);
      setData((list) => [...list, created]);
      setAdding(false);
      toast.success("Project created");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await deleteProject(id);
      setData((list) => list.filter((project) => project.id !== id));
      toast.success("Project deleted");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  const showForm = adding && isManager;
  return (
    <>
      {confirmDialog}
      <PageHeader
        title="Projects"
        actions={isManager && projects && <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>New project</Button>}
      />
      {projects ? (
        projects.length === 0 && !showForm ? (
          <EmptyState text="No projects yet" />
        ) : (
          <div className="jc-projects">
            {showForm && <CreateForm what="project" minName={3} maxDescription={500} busy={busy} onCreate={create} onCancel={() => setAdding(false)} />}
            {[...projects].sort((a, b) => a.id - b.id).map((project) => (
              <ProjectCard
                key={project.id}
                name={project.projectName}
                href={`/workspace/${workspaceId}/projects/${project.id}/issues`}
                issues={newestTitles(project)}
                onDelete={
                  isManager
                    ? () =>
                        ask({
                          title: `Delete ${project.projectName}?`,
                          text: "Its issues and their comments are deleted too. You cannot undo this.",
                          confirmLabel: "Delete project",
                          onConfirm: () => remove(project.id),
                        })
                    : undefined
                }
              />
            ))}
          </div>
        )
      ) : error ? (
        <WorkspaceError error={error} what="the projects" onRetry={retry} />
      ) : (
        <div className="jc-projects"><LoadingRows rows={2} shape="card" /></div>
      )}
    </>
  );
}

export default ProjectsPage;
