import { useSyncExternalStore } from "react";
import toast from "react-hot-toast";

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

/**
 * fetch for addresses that need a login. On a 401 the login has ended: ProtectedRoute then
 * shows the login page. The promise stays open in that case, so the page that is
 * going away does not also show its own error.
 */
export const authFetch = async (url: string, options?: RequestInit): Promise<Response> => {
  const token = localStorage.getItem("token");
  const response = await fetch(url, options);
  if (response.status !== 401) return response;

  // Several requests can fail together. Only the first one still finds its token here.
  if (token && localStorage.getItem("token") === token) {
    clearSession();
    toast.error("Your login ended. Log in again.");
  }
  return new Promise<Response>(() => {});
};

/** The JSON of a good answer. Throws on an error answer, so it never ends up on the page as data. */
export const readJson = async <T>(response: Response): Promise<T> => {
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  return response.json();
};
