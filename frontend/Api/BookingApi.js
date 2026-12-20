import client from "./client.js";

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const createBooking = asyncHandler(async (payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/bookings`, {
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

const payBooking = asyncHandler(async (id, payload, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/bookings/${id}/pay`, {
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

const getMyBookings = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/my-bookings`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const getAdminBookings = asyncHandler(async (token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/bookings`, {
                method: "GET",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token }
    )
);

const updateBookingStatus = asyncHandler(async (id, status, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/bookings/${id}/status`, {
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

const deleteBooking = asyncHandler(async (id, token) =>
    fetchWithRefresh(
        () =>
            fetch(`${API_BASE_URL}/admin/bookings/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: typeof token === "string" && token ? { Authorization: `Bearer ${token}` } : {},
            }),
        { token, allowNoContent: true }
    )
);

export default {
    createBooking,
    payBooking,
    getMyBookings,
    getAdminBookings,
    updateBookingStatus,
    deleteBooking,
};
