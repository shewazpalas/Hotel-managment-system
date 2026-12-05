import apiRequest from "./client.js";

function createBooking(payload, token) {
    return apiRequest("/bookings", { method: "POST", body: payload, token });
}

function payBooking(id, payload, token) {
    return apiRequest(`/bookings/${id}/pay`, { method: "POST", body: payload, token });
}

function getMyBookings(token) {
    return apiRequest("/my-bookings", { token });
}

function getAdminBookings(token) {
    return apiRequest("/admin/bookings", { token });
}

function updateBookingStatus(id, status, token) {
    return apiRequest(`/admin/bookings/${id}/status`, {
        method: "PATCH",
        body: { status },
        token,
    });
}

function deleteBooking(id, token) {
    return apiRequest(`/admin/bookings/${id}`, { method: "DELETE", token });
}

export default {
    createBooking,
    payBooking,
    getMyBookings,
    getAdminBookings,
    updateBookingStatus,
    deleteBooking,
};
