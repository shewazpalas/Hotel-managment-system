import client from "./client.js";

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const createSale = asyncHandler(async (payload, token) => {
    const res = await fetch(`${API_BASE_URL}/sales`, {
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

const getSales = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/sales`, {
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

export default {
    createSale,
    getSales,
};
