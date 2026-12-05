import apiRequest from "./client.js";

function getHousekeepingTasks(token) {
    return apiRequest("/housekeeping", { token });
}

function createHousekeepingTask(payload, token) {
    return apiRequest("/housekeeping", { method: "POST", body: payload, token });
}

function updateHousekeepingTask(id, payload, token) {
    return apiRequest(`/housekeeping/${id}`, { method: "PUT", body: payload, token });
}

function deleteHousekeepingTask(id, token) {
    return apiRequest(`/housekeeping/${id}`, { method: "DELETE", token });
}

export default {
    getHousekeepingTasks,
    createHousekeepingTask,
    updateHousekeepingTask,
    deleteHousekeepingTask,
};
