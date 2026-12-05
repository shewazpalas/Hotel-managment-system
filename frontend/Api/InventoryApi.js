import apiRequest from "./client.js";

function getInventoryItems(token) {
    return apiRequest("/inventory", { token });
}

function createInventoryItem(payload, token) {
    return apiRequest("/inventory", { method: "POST", body: payload, token });
}

function updateInventoryItem(id, payload, token) {
    return apiRequest(`/inventory/${id}`, { method: "PUT", body: payload, token });
}

function deleteInventoryItem(id, token) {
    return apiRequest(`/inventory/${id}`, { method: "DELETE", token });
}

export default {
    getInventoryItems,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
};
