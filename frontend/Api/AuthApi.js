import client from "./client.js";

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const registerUser = asyncHandler(async (payload) => {
    const res = await fetch(`${API_BASE_URL}/register`, {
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

const loginUser = asyncHandler(async (payload) => {
    const res = await fetch(`${API_BASE_URL}/login`, {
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

const refreshToken = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: token }),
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

const logoutUser = asyncHandler(async (accessToken, refreshTokenValue) => {
    const res = await fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        headers: accessToken
            ? {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessToken}`,
              }
            : { "Content-Type": "application/json" },
        body: JSON.stringify(refreshTokenValue ? { refreshToken: refreshTokenValue } : {}),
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

const forgotPassword = asyncHandler(async (email) => {
    const res = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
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

const resetPassword = asyncHandler(async (payload) => {
    const res = await fetch(`${API_BASE_URL}/reset-password`, {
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

const getMe = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/me`, {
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
    registerUser,
    loginUser,
    refreshToken,
    logoutUser,
    forgotPassword,
    resetPassword,
    getMe,
};
