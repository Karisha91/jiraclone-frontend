import { api } from "./api";
import type { Issue } from "./IssueService";

export interface Project {
  id: number;
  projectName: string;
  description: string;
  workspaceId: number;
  /** Only id, title, status and priority. */
  issues: Pick<Issue, "id" | "title" | "status" | "priority">[];
}

export const getAllProjectsByWorkspaceId = (workspaceId: number) =>
  api<Project[]>(`/api/workspace/${workspaceId}/projects`);

export const createProject = (projectName: string, description: string, workspaceId: number) =>
  api<Project>("/api/projects", { method: "POST", body: { projectName, description, workspaceId } });

export const deleteProject = (id: number) => api(`/api/projects/${id}`, { method: "DELETE" });
