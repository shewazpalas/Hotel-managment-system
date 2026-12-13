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

    const storedRefreshToken = localStorage.getItem("refreshToken");
    if (!storedRefreshToken) {
        return null;
    }

    activeRefreshPromise = (async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/refresh-token`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken: storedRefreshToken }),
            });

            if (!res.ok) {
                clearSession();
                return null;
            }

            const data = await res.json();
            if (!data?.token) {
                clearSession();
                return null;
            }

            localStorage.setItem("token", data.token);
            if (data.refreshToken) {
                localStorage.setItem("refreshToken", data.refreshToken);
            }
            if (data.user) {
                localStorage.setItem("user", JSON.stringify(data.user));
            }
            window.dispatchEvent(new Event("auth-change"));
            return data.token;
        } catch {
            clearSession();
            return null;
        } finally {
            activeRefreshPromise = null;
        }
    })();

    return activeRefreshPromise;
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
    asyncHandler,
};
