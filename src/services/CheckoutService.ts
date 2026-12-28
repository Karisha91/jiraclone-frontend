import { authFetch } from "../utils/session";
export const createCheckoutSession = async (): Promise<string> => {
    const response = await authFetch(`${import.meta.env.VITE_API_URL}/api/checkout`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
    });
    const text = await response.text();
    // An error answer is a message to show. It must never be opened as if it were the payment page.
    if (!response.ok) throw new Error(text || "Could not start the payment. Try again later.");
    return text;
}