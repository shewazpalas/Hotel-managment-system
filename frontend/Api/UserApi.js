import apiRequest from "./client.js";
import permissionApi from "../permission/permissionApi.js";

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
    return permissionApi.getPermissions(token);
}

function updatePermission(payload, token) {
    return permissionApi.updatePermission(payload, token);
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
