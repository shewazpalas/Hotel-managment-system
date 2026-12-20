import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const sendContactMessage = asyncHandler(async (payload) =>
    fetchWithRefresh(() =>
        fetch(`${API_BASE_URL}/contact`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        })
    )
);

const getContactMessages = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/contact-messages`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const markContactMessageRead = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/contact-messages/${id}/read`, {
                method: "PUT",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const deleteContactMessage = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/contact-messages/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

export default {
    sendContactMessage,
    getContactMessages,
    markContactMessageRead,
    deleteContactMessage,
};
