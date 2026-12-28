import { authFetch, readJson } from "../utils/session";
export enum Status {
  TO_DO = "TO_DO",
  IN_PROGRESS = "IN_PROGRESS",
  IN_REVIEW = "IN_REVIEW",
  DONE = "DONE"
}

export enum Priority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}
export interface Issue {
    id: number;
    title: string;
    description: string;
    status: Status;
    priority: Priority;
    projectName: string;
    reporterUsername: string;
    assigneeUsername: string;
    projectId: number;
    assigneeAvatarUrl?: string;
    reporterAvatarUrl?: string;
    workspaceId: number;
    position: number;
}
export interface Comment {
    id: number;
    content: string;
    createdAt: string;
    author: string;
    authorAvatarUrl?: string;
}

export interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    pageNumber: number;
    last: boolean;
    first: boolean;
}

export interface User {
  id: number;
  username: string;
  avatarUrl: string;
}


export const getIssuesByProjectIdForBoard = async (projectId: number): Promise<Issue[]> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${projectId}/board`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return readJson(response);

      }


export interface IssueFilters {
    status?: Status;
    priority?: Priority;
    mine?: boolean;
}

export const getIssuesByProjectId = async (id: number,  page: number = 0, size: number = 10, filters: IssueFilters = {}): Promise<PageResponse<Issue>> => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (filters.status) query.set("status", filters.status);
    if (filters.priority) query.set("priority", filters.priority);
    if (filters.mine) query.set("mine", "true");
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/issues/project/${id}?${query}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return readJson(response);
};


export const deleteIssue = async (issueId: number): Promise<Response> => {
    return authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${issueId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
};

export const createIssue = async (title: string, description: string, status: Status, priority: Priority, id: number): Promise<Response> => {
  
    return authFetch(`${import.meta.env.VITE_API_URL}/api/issues`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            description,
            status,
            priority,
            projectId: id
          }),
        });
};


export const updateIssue =  async (title: string, description: string, status: Status, priority: Priority, id: number): Promise<Response> => {
    return authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, description, status, priority }),
    });
};

export const getIssueById =  async (id: number): Promise<Issue> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${id}`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    });
    return readJson(response);
};

export const getCommentsByIssueId = async (id: number, page: number = 0, size: number = 5): Promise<PageResponse<Comment>> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/comments/${id}?page=${page}&size=${size}`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    });
    return readJson(response);
};

  export const deleteComment = async (commentId: number): Promise<Response> => {
    return authFetch(`${import.meta.env.VITE_API_URL}/api/comments/${commentId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
}

export const getAllIssuesByWorkspaceId = async (workspaceId: number): Promise<Issue[]> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/workspace/${workspaceId}/issues`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    });
    return readJson(response);
}

export const assignDeveloperToIssue = async (issueId: number, developerId: number): Promise<Response> => {
  return authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${issueId}/assign`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ assigneeId: developerId }),
  });
}

export const moveIssueToStatus = async (issueId: number, newStatus: Status, newPosition: number): Promise<Response> => {
  return authFetch(`${import.meta.env.VITE_API_URL}/api/issues/${issueId}/move`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status: newStatus, position: newPosition }), 
  });
} 
 


