import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { API_URL } from "../services/api";
import { getMyNotifications, type Notification, markNotificationAsRead } from "../services/notificationService";


/** Starts when someone logs in (userId is set) and stops when they log out (userId is null). */
export function useNotifications(userId: number | null) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!userId) return;
    let stopped = false;

    getMyNotifications()
      .then((data) => {
        if (stopped) return;
        // Keep what came in live while the list was loading
        setNotifications((prev) => [
          ...data,
          ...prev.filter((live) => !data.some((n) => n.id === live.id)),
        ]);
      })
      .catch(() => console.error("Could not load the notifications"));

    const client = new Client({
      webSocketFactory: () => new SockJS(`${API_URL}/ws`),
      // Read again on every reconnect, because changing your username gives you a new token
      beforeConnect: (c) => {
        c.connectHeaders = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      },
      onConnect: () => {
        client.subscribe(`/queue/notifications/${userId}`, (message) => {
          const notification: Notification = JSON.parse(message.body);
          setNotifications((prev) => [...prev, notification]);
        });
      },
    });

    client.activate();

    return () => {
      stopped = true;
      client.deactivate();
      setNotifications([]);
    };
  }, [userId]);

  const markAsRead = async (notificationId: number) => {
    try {
      await markNotificationAsRead(notificationId);
    } catch {
      return; // it stays unread
    }
    setNotifications((prev) => prev.map((n) => n.id === notificationId ? { ...n, isRead: true } : n));
  };

  return { notifications, markAsRead };
}
