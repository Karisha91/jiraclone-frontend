import { useSyncExternalStore } from "react";

// The one place that stores the login token and the last workspace. Everything that reads them
// through useToken() and useWorkspaceId() is updated on login and logout, also when that happens in another tab.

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

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

export const useToken = (): string | null => useSyncExternalStore(subscribe, () => localStorage.getItem("token"));

/** The workspace that was opened last. */
export const useWorkspaceId = (): number | null =>
  useSyncExternalStore(subscribe, () => Number(localStorage.getItem("workspaceId")) || null);

export const saveWorkspaceId = (id: number) => {
  localStorage.setItem("workspaceId", String(id));
  notify();
};

/** After it was deleted, or when this person may not open it any more. */
export const forgetWorkspace = (id: number) => {
  if (localStorage.getItem("workspaceId") !== String(id)) return;
  localStorage.removeItem("workspaceId");
  notify();
};
