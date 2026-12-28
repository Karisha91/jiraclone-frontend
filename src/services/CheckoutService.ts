import { api } from "./api";

/** Resolves with the address of the payment page. */
export const createCheckoutSession = () => api<string>("/api/checkout", { method: "POST" });
