import { authFetch, readJson } from "../utils/session";

export interface Account {
    id: number;
    username: string;
    email: string;
    role: string;
    avatarUrl: string | null;
    subscriptionStatus: "FREE" | "PREMIUM" | "EXPIRED";
}

const ME = `${import.meta.env.VITE_API_URL}/api/users/me`;

const authorization = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

export const getMyAccount = async (): Promise<Account> =>
    readJson(await authFetch(ME, { headers: authorization() }));

/** A good answer holds a new login token. */
export const changePassword = (oldPassword: string, newPassword: string): Promise<Response> =>
    authFetch(`${ME}/change-password`, {
        method: "PUT",
        headers: { ...authorization(), "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
    });

/** A good answer holds a new login token. */
export const changeUsername = (username: string): Promise<Response> =>
    authFetch(`${ME}/username`, {
        method: "PUT",
        headers: { ...authorization(), "Content-Type": "text/plain" },
        body: username,
    });

export const uploadAvatar = (avatar: File): Promise<Response> => {
    const body = new FormData();
    body.append("avatar", avatar);
    return authFetch(`${ME}/upload`, { method: "POST", headers: authorization(), body });
};
