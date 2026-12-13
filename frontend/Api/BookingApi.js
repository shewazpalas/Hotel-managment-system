import client from "./client.js";

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const createBooking = asyncHandler(async (payload, token) => {
    const res = await fetch(`${API_BASE_URL}/bookings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const payBooking = asyncHandler(async (id, payload, token) => {
    const res = await fetch(`${API_BASE_URL}/bookings/${id}/pay`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const getMyBookings = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/my-bookings`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const getAdminBookings = asyncHandler(async (token) => {
    const res = await fetch(`${API_BASE_URL}/admin/bookings`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const updateBookingStatus = asyncHandler(async (id, status, token) => {
    const res = await fetch(`${API_BASE_URL}/admin/bookings/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

const deleteBooking = asyncHandler(async (id, token) => {
    const res = await fetch(`${API_BASE_URL}/admin/bookings/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (res.status === 204) {
        return null;
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if ((res.status === 401 || res.status === 403) && token) {
            await refreshAccessToken();
        }
        const detail =
            data?.message && data?.error && data.message !== data.error
                ? `${data.message}: ${data.error}`
                : data?.message || data?.error || `Request failed with status ${res.status}`;
        throw new Error(detail);
    }

    return data;
});

export default {
    createBooking,
    payBooking,
    getMyBookings,
    getAdminBookings,
    updateBookingStatus,
    deleteBooking,
};
