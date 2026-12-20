import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const registerUser = asyncHandler(async (payload) => {
    const res = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        credentials: "include",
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
        credentials: "include",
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
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(typeof token === "string" && token ? { refreshToken: token } : {}),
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
        credentials: "include",
        headers:
            typeof accessToken === "string" && accessToken
                ? {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${accessToken}`,
                  }
                : { "Content-Type": "application/json" },
        body: JSON.stringify(
            typeof refreshTokenValue === "string" && refreshTokenValue
                ? { refreshToken: refreshTokenValue }
                : {}
        ),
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
        credentials: "include",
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
        credentials: "include",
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

const getMe = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/me`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

export default {
    registerUser,
    loginUser,
    refreshToken,
    logoutUser,
    forgotPassword,
    resetPassword,
    getMe,
};
