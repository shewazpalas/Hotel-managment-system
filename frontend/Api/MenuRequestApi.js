import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getMenu = asyncHandler(async () =>
    fetchWithRefresh(() =>
        fetch(`${API_BASE_URL}/menu`, {
            method: "GET",
            credentials: "include",
        })
    )
);

const createMenuItem = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/menu`, {
                method: "POST",
                credentials: "include",
                headers:
                    typeof token === "string" && token
                        ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
                        : { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            }),
        { token }
    )
);

const updateMenuItem = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/menu/${id}`, {
                method: "PUT",
                credentials: "include",
                headers:
                    typeof token === "string" && token
                        ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
                        : { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            }),
        { token }
    )
);

const deleteMenuItem = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/menu/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

const createMenuRequest = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/menu-requests`, {
                method: "POST",
                credentials: "include",
                headers:
                    typeof token === "string" && token
                        ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
                        : { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            }),
        { token }
    )
);

const getAdminMenuRequests = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/menu-requests`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const updateMenuRequestStatus = asyncHandler(async (id, status, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/menu-requests/${id}/status`, {
                method: "PATCH",
                credentials: "include",
                headers:
                    typeof token === "string" && token
                        ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
                        : { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            }),
        { token }
    )
);

const deleteMenuRequest = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/menu-requests/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

export default {
    getMenu,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    createMenuRequest,
    getAdminMenuRequests,
    updateMenuRequestStatus,
    deleteMenuRequest,
};
