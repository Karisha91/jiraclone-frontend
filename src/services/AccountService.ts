import { api } from "./api";

export interface Account {
  id: number;
  username: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  subscriptionStatus: "FREE" | "PREMIUM" | "EXPIRED";
  /** The account that all visitors of the demo share. The server refuses every change to it. */
  demo: boolean;
}

export interface Person {
  id: number;
  username: string;
  avatarUrl: string | null;
}

export const getPerson = (id: string) => api<Person>(`/api/users/${encodeURIComponent(id)}`);

export const getMyAccount = () => api<Account>("/api/users/me");

/** Resolves with a new login token. */
export const changePassword = (oldPassword: string, newPassword: string) =>
  api<string>("/api/users/me/change-password", { method: "PUT", body: { oldPassword, newPassword } });

/** Resolves with a new login token. */
export const changeUsername = (username: string) =>
  api<string>("/api/users/me/username", { method: "PUT", body: username });

/** Resolves with the address of the picture. */
export const uploadAvatar = (avatar: File) => {
  const body = new FormData();
  body.append("avatar", avatar);
  return api<string>("/api/users/me/upload", { method: "POST", body });
};
