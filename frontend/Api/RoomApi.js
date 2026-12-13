import client from "./client.js";

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const getRooms = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/rooms`, {
        method: "GET",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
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

const createRoom = asyncHandler(async (payload, token) => {
    const res = await fetch(`${API_BASE_URL}/rooms`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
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

const updateRoom = asyncHandler(async (id, payload, token) => {
    const res = await fetch(`${API_BASE_URL}/rooms/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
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

const deleteRoom = asyncHandler(async (id, token) => {
    const res = await fetch(`${API_BASE_URL}/rooms/${id}`, {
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
    getRooms,
    createRoom,
    updateRoom,
    deleteRoom,
};
