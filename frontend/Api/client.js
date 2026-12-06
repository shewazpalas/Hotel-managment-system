const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

let activeRefreshPromise = null;

function clearSession() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    window.dispatchEvent(new Event("auth-change"));
}

async function refreshAccessToken() {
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
}

/**
 * Performs a JSON HTTP request, automatically refreshing expired access tokens once when possible.
 */
async function apiRequest(path, { method = "GET", body, token, _retried = false } = {}) {
    const headers = {};
    const options = { method, headers };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, options);

    const isAuthEndpoint =
        path === "/login" ||
        path === "/register" ||
        path === "/refresh-token" ||
        path === "/logout";

    if ((res.status === 401 || res.status === 403) && token && !_retried && !isAuthEndpoint) {
        const refreshedToken = await refreshAccessToken();
        if (refreshedToken) {
            return apiRequest(path, { method, body, token: refreshedToken, _retried: true });
        }
    }

    if (res.status === 204) {
        return null;
    }

    let data = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
}

export default apiRequest;
