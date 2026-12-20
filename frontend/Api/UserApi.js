import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getEmployees = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/employees`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const createEmployee = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/employees`, {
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

const updateEmployee = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/employees/${id}`, {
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

const deleteEmployee = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/employees/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

const getAdminStats = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/stats`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

export default {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAdminStats,
};
