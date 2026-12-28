import { useSyncExternalStore } from "react";

// The one place that stores the login token. Everything that reads it through useToken()
// is updated on login and logout, also when that happens in another tab.

const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const saveToken = (token: string) => {
  localStorage.setItem("token", token);
  notify();
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("workspaceId");
  notify();
};

export const useToken = (): string | null =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
    () => localStorage.getItem("token"),
  );
