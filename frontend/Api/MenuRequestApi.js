import apiRequest from "./client.js";

function getMenu() {
    return apiRequest("/menu");
}

function createMenuItem(payload, token) {
    return apiRequest("/menu", { method: "POST", body: payload, token });
}

function updateMenuItem(id, payload, token) {
    return apiRequest(`/menu/${id}`, { method: "PUT", body: payload, token });
}

function deleteMenuItem(id, token) {
    return apiRequest(`/menu/${id}`, { method: "DELETE", token });
}

function createMenuRequest(payload, token) {
    return apiRequest("/menu-requests", { method: "POST", body: payload, token });
}

function getAdminMenuRequests(token) {
    return apiRequest("/admin/menu-requests", { token });
}

function updateMenuRequestStatus(id, status, token) {
    return apiRequest(`/admin/menu-requests/${id}/status`, {
        method: "PATCH",
        body: { status },
        token,
    });
}

function deleteMenuRequest(id, token) {
    return apiRequest(`/admin/menu-requests/${id}`, { method: "DELETE", token });
}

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
