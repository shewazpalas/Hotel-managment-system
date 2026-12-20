import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getCustomers = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/customers`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const createCustomer = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/customers`, {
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

const updateCustomer = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/customers/${id}`, {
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

const deleteCustomer = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/customers/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

export default {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
};
