import { authFetch, readJson } from "../utils/session";
import { Issue } from "../services/IssueService";

export interface Project {
    id: number;
    projectName: string;
    description: string;
    workspaceId: number;
    issues: Issue[];

}




export const  getProjects = async (): Promise<Project[]> => {
    
        const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/projects`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        return readJson(response);
    
    
}
export const deleteProject = async (id: number): Promise<Response> => {
    return authFetch(`${import.meta.env.VITE_API_URL}/api/projects/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });
  };

  export const createProject = async (projectName: string, description: string, workspaceId: number): Promise<Response> => {
    return authFetch(`${import.meta.env.VITE_API_URL}/api/projects`, {
      method: "POST",
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
        }
        ,body: JSON.stringify({ projectName: projectName, description, workspaceId })

    });
};