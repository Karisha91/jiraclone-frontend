import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import "./Projects.css";
import {
  deleteProject,
  createProject,
  getAllProjectsByWorkspaceId,
  type Project,
} from "../services/ProjectService";
import { useConfirm } from "../hooks/useConfirm";
import { errorMessage } from "../services/api";
import toast from "react-hot-toast";

function ProjectsPage() {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const [ask, confirmDialog] = useConfirm();

  const handleDelete = async (id: number) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((project) => project.id !== id));
      toast.success("Project deleted!");
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!projectName || !description) {
      toast.error("Project name and description are required");
      return;
    }
    if (workspaceId) {
      try {
        const data = await createProject(
          projectName,
          description,
          Number(workspaceId),
        );
        setProjects([...projects, data]);
        toast.success("Project created!");
        setProjectName("");
        setDescription("");
      } catch (error: unknown) {
        toast.error(errorMessage(error));
      }
    }
  };

  useEffect(() => {
    if (workspaceId) {
      getAllProjectsByWorkspaceId(Number(workspaceId)).then((data) => {
        setProjects(data);
      }).catch((error) => toast.error(errorMessage(error)))
        .finally(() => setLoading(false));
    }
  }, [workspaceId]);

  return (
    <div>
      {confirmDialog}
      <div className="projects-container">
        <div className="projects-header">
          <h1>Projects</h1>
          <p>Manage your projects</p>
        </div>

        {loading && <p className="projects-empty">Loading projects...</p>}
        {!loading && projects.length === 0 && (
          <p className="projects-empty">No projects found. Add one below.</p>
        )}

        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-card-header">
                <Link to={`/workspace/${workspaceId}/projects/${project.id}/issues`}>
                  {project.projectName}
                </Link>
                <button
                  className="delete-btn"
                  onClick={() => ask({
                    title: `Delete ${project.projectName}?`,
                    text: "Its issues and their comments are deleted too. You cannot undo this.",
                    confirmLabel: "Delete project",
                    onConfirm: () => handleDelete(project.id),
                  })}
                >
                  Delete
                </button>
              </div>
              <div className="project-issues">
                {project.issues.map((issue) => (
                  <div key={issue.id} className="list-issues">
                    {issue.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="add-project-form">
          <h3>New Project</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit">Add Project</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ProjectsPage;
