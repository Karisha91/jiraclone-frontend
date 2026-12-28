import toast from "react-hot-toast";
import { clearSession } from "../utils/session";

/** The one way to talk to the backend: address, login token, JSON, errors and an ended login. */

export const API_URL: string = import.meta.env.VITE_API_URL;

/** Status 0 means no answer at all. The message is empty if the server sent none that people can read. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** An object is sent as JSON, a string as plain text, FormData as it is. */
  body?: object | string | FormData;
  /** For login, register and password reset. Sends no token, and a 401 is an ordinary error. */
  withoutLogin?: boolean;
}

const isJson = (response: Response) => response.headers.get("Content-Type")?.includes("json") ?? false;

/**
 * Resolves with the JSON of the answer, or its text if it is not JSON. Rejects with an ApiError.
 *
 * On a 401 the login has ended, and ProtectedRoute shows the login page. The promise then stays
 * open, so the page that is going away does not also show its own error.
 */
export async function api<T = void>(path: string, { method = "GET", body, withoutLogin }: Options = {}): Promise<T> {
  const token = withoutLogin ? null : localStorage.getItem("token");
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (typeof body === "string") headers["Content-Type"] = "text/plain";
  else if (body && !(body instanceof FormData)) headers["Content-Type"] = "application/json";

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: body === undefined || typeof body === "string" || body instanceof FormData ? body : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, "Could not reach the server. Try again.");
  });

  if (response.status === 401 && !withoutLogin) {
    // Several requests can fail together. Only the first one still finds its token here.
    if (token && localStorage.getItem("token") === token) {
      clearSession();
      toast.error("Your login ended. Log in again.");
    }
    return new Promise<T>(() => {});
  }

  const text = await response.text();
  if (!response.ok) {
    // Our own messages are plain text. JSON or HTML comes from the framework or the host, and is not for people.
    const readable = response.headers.get("Content-Type")?.startsWith("text/plain");
    throw new ApiError(response.status, readable ? text : "");
  }
  return (isJson(response) && text ? JSON.parse(text) : text) as T;
}

/** One sentence to show for a failed request. byStatus replaces the message of the server. */
export function errorMessage(error: unknown, byStatus: Record<number, string> = {}): string {
  if (error instanceof ApiError) {
    if (byStatus[error.status]) return byStatus[error.status];
    if (error.message) return error.message;
    if (error.status === 403) return "You are not allowed to do this";
    if (error.status === 404) return "This does not exist, or you cannot open it";
    if (error.status === 429) return "Too many requests, please try again later";
  }
  return "Something went wrong, please try again";
}
