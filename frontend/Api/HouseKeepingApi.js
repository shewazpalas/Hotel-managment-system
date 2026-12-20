import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getHousekeepingTasks = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/housekeeping`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const createHousekeepingTask = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/housekeeping`, {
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

const updateHousekeepingTask = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/housekeeping/${id}`, {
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

const deleteHousekeepingTask = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/housekeeping/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

export default {
    getHousekeepingTasks,
    createHousekeepingTask,
    updateHousekeepingTask,
    deleteHousekeepingTask,
};
