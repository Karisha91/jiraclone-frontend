import { api } from "./api";

export interface OwnerSummary {
  id: number;
  username: string;
  avatarUrl: string | null;
}

export interface MemberSummary {
  id: number;
  username: string;
  avatarUrl: string | null;
}

export interface ProjectSummary {
  id: number;
  name: string;
}

export interface Workspace {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  owner: OwnerSummary;
  members: MemberSummary[];
  projects: ProjectSummary[];
}

export const getWorkspaces = () => api<Workspace[]>("/api/workspace");

export const getWorkspace = (workspaceId: number) => api<Workspace>(`/api/workspace/${workspaceId}`);

export const createWorkspace = (name: string, description: string) =>
  api<Workspace>("/api/workspace", { method: "POST", body: { name, description } });

export const updateWorkspace = (workspaceId: number, name: string, description: string) =>
  api<Workspace>(`/api/workspace/${workspaceId}`, { method: "PUT", body: { name, description } });

export const deleteWorkspace = (workspaceId: number) => api(`/api/workspace/${workspaceId}`, { method: "DELETE" });

export const addMemberToWorkspace = (workspaceId: number, username: string) =>
  api<MemberSummary>(`/api/workspace/${workspaceId}/members`, { method: "POST", body: { username } });

export const removeMember = (workspaceId: number, username: string) =>
  api(`/api/workspace/${workspaceId}/members`, { method: "DELETE", body: { username } });
