import client from "./client.js";

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const sendContactMessage = asyncHandler(async (payload) => {
    const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const getContactMessages = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/contact-messages`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const markContactMessageRead = asyncHandler(async (id, token) => {
    const res = await fetch(`${API_BASE_URL}/admin/contact-messages/${id}/read`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const deleteContactMessage = asyncHandler(async (id, token) => {
    const res = await fetch(`${API_BASE_URL}/admin/contact-messages/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (res.status === 204) {
        return null;
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

export default {
    sendContactMessage,
    getContactMessages,
    markContactMessageRead,
    deleteContactMessage,
};
