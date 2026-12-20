const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

let activeRefreshPromise = null;

const clearSession = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    window.dispatchEvent(new Event("auth-change"));
};

const refreshAccessToken = async () => {
    if (activeRefreshPromise) {
        return activeRefreshPromise;
    }

    activeRefreshPromise = (async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/refresh-token`, {
                method: "POST",
                credentials: "include",
            });

            if (!res.ok) {
                clearSession();
                return null;
            }

            const data = await res.json().catch(() => null);
            if (!data?.user) {
                clearSession();
                return null;
            }

            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            window.dispatchEvent(new Event("auth-change"));
            return data.user;
        } catch {
            clearSession();
            return null;
        } finally {
            activeRefreshPromise = null;
        }
    })();

    return activeRefreshPromise;
};

const shouldRefreshSession = (res, data, token) =>
    Boolean(token) &&
    (res.status === 401 || (res.status === 403 && data?.message === "Invalid or expired token"));

const buildApiErrorMessage = (res, data) =>
    data?.message && data?.error && data.message !== data.error
        ? `${data.message}: ${data.error}`
        : data?.message || data?.error || `Request failed with status ${res.status}`;

/**
 * Executes a fetch factory and retries once after refreshing HttpOnly cookies on expired auth.
 */
const fetchWithRefresh = async (sendRequest, { token = false, allowNoContent = false } = {}) => {
    let res = await sendRequest();

    if (allowNoContent && res.status === 204) {
        return null;
    }

    let data = await res.json().catch(() => null);

    if (!res.ok && shouldRefreshSession(res, data, token)) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            res = await sendRequest();
            if (allowNoContent && res.status === 204) {
                return null;
            }
            data = await res.json().catch(() => null);
        }
    }

    if (!res.ok) {
        throw new Error(buildApiErrorMessage(res, data));
    }

    return data;
};

/**
 * Wraps an async frontend API function with centralized error logging and propagation.
 */
const asyncHandler = (fn) => async (...args) => {
    try {
        return await fn(...args);
    } catch (error) {
        console.error("API error:", error);
        throw error;
    }
};

export default {
    API_BASE_URL,
    refreshAccessToken,
    fetchWithRefresh,
    asyncHandler,
};
