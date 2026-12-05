import apiRequest from "./client.js";

function getEmployees(token) {
    return apiRequest("/employees", { token });
}

function createEmployee(payload, token) {
    return apiRequest("/employees", { method: "POST", body: payload, token });
}

function updateEmployee(id, payload, token) {
    return apiRequest(`/employees/${id}`, { method: "PUT", body: payload, token });
}

function deleteEmployee(id, token) {
    return apiRequest(`/employees/${id}`, { method: "DELETE", token });
}

function getPermissions(token) {
    return apiRequest("/permissions", { token });
}

function updatePermission(payload, token) {
    return apiRequest("/permissions", { method: "POST", body: payload, token });
}

function getAdminStats(token) {
    return apiRequest("/admin/stats", { token });
}

export default {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getPermissions,
    updatePermission,
    getAdminStats,
};
