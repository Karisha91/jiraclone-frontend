import { api } from "./api";

export interface Notification {
  id: number;
  message: string;
  issueId: number | null;
  workspaceId: number | null;
  isRead: boolean;
}

export const getMyNotifications = () => api<Notification[]>("/api/notifications");

export const markNotificationAsRead = (notificationId: number) =>
  api<Notification>(`/api/notifications/${notificationId}/read`, { method: "PUT" });
