import type { Priority, Status } from "../design-system/components/types";
import { api } from "./api";

// The same types as the components, so an issue from the API can be passed to them as it is
export type { Priority, Status };

export interface Issue {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  projectName: string;
  reporterUsername: string | null;
  assigneeUsername: string | null;
  projectId: number;
  assigneeAvatarUrl?: string | null;
  reporterAvatarUrl?: string | null;
  workspaceId: number;
  position: number;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  author: string | null;
  authorAvatarUrl?: string | null;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  last: boolean;
  first: boolean;
}

export interface IssueFilters {
  status?: Status;
  priority?: Priority;
  mine?: boolean;
}

export const getIssuesByProjectIdForBoard = (projectId: number) => api<Issue[]>(`/api/issues/${projectId}/board`);

export const getIssuesByProjectId = (projectId: number, page = 0, size = 10, filters: IssueFilters = {}) => {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (filters.status) query.set("status", filters.status);
  if (filters.priority) query.set("priority", filters.priority);
  if (filters.mine) query.set("mine", "true");
  return api<PageResponse<Issue>>(`/api/issues/project/${projectId}?${query}`);
};

export const getAllIssuesByWorkspaceId = (workspaceId: number) =>
  api<Issue[]>(`/api/workspace/${workspaceId}/issues`);

export const getIssueById = (id: number) => api<Issue>(`/api/issues/${id}`);

export const createIssue = (
  title: string,
  description: string,
  status: Status,
  priority: Priority,
  projectId: number,
) => api<Issue>("/api/issues", { method: "POST", body: { title, description, status, priority, projectId } });

export const updateIssue = (title: string, description: string, status: Status, priority: Priority, id: number) =>
  api<Issue>(`/api/issues/${id}`, { method: "PUT", body: { title, description, status, priority } });

export const deleteIssue = (issueId: number) => api(`/api/issues/${issueId}`, { method: "DELETE" });

export const assignDeveloperToIssue = (issueId: number, assigneeId: number) =>
  api<Issue>(`/api/issues/${issueId}/assign`, { method: "PUT", body: { assigneeId } });

export const moveIssueToStatus = (issueId: number, status: Status, position: number) =>
  api<Issue>(`/api/issues/${issueId}/move`, { method: "PATCH", body: { status, position } });

export const getCommentsByIssueId = (issueId: number, page = 0, size = 5) =>
  api<PageResponse<Comment>>(`/api/comments/${issueId}?page=${page}&size=${size}`);

export const addComment = (issueId: number, content: string) =>
  api<Comment>("/api/comments", { method: "POST", body: { content, issueId } });

export const deleteComment = (commentId: number) => api(`/api/comments/${commentId}`, { method: "DELETE" });
