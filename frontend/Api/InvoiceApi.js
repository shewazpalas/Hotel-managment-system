import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getInvoices = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/invoices`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const createInvoice = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/invoices`, {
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

const payInvoice = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/invoices/${id}/pay`, {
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

export default {
    getInvoices,
    createInvoice,
    payInvoice,
};
