import { authFetch, readJson } from "../utils/session";
export interface Notification {
    id: number;
    message: string;
    issueId: number | null;
    workspaceId: number | null;
    isRead: boolean;
}


export const getMyNotifications = async (): Promise<Notification[]> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/notifications`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return readJson(response);
};

export const markNotificationAsRead = async (notificationId: number): Promise<Response> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/notifications/${notificationId}/read`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response;
};



