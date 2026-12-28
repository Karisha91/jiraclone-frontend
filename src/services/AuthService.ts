import { api } from "./api";

export const login = async (username: string, password: string): Promise<string> => {
  const { token } = await api<{ token: string }>("/api/auth/login", {
    method: "POST",
    body: { username, password },
    withoutLogin: true,
  });
  return token;
};

/** Opens the demo account that all visitors share. Resolves with a login token. */
export const openDemo = async (): Promise<string> => {
  const { token } = await api<{ token: string }>("/api/auth/demo", { method: "POST", withoutLogin: true });
  return token;
};

export const register = (username: string, email: string, password: string) =>
  api("/api/auth/register", { method: "POST", body: { username, email, password }, withoutLogin: true });

/** Resolves with the sentence to show. */
export const forgotPassword = (email: string) =>
  api<string>("/api/auth/forgot-password", { method: "POST", body: { email }, withoutLogin: true });

/** Resolves with the sentence to show. */
export const resetPassword = (token: string | null, newPassword: string) =>
  api<string>("/api/auth/reset-password", { method: "POST", body: { token, newPassword }, withoutLogin: true });
