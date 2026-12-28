import { createContext, useContext } from "react";
import type { Notification } from "../services/notificationService";

interface NotificationContextType {
  notifications: Notification[];
  markAsRead: (notificationId: number) => void;
}

export const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  markAsRead: () => {},
});

export function useNotificationContext() {
  return useContext(NotificationContext);
}