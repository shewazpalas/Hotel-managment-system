import apiRequest from "./client.js";

function getCustomers(token) {
    return apiRequest("/customers", { token });
}

function createCustomer(payload, token) {
    return apiRequest("/customers", { method: "POST", body: payload, token });
}

function updateCustomer(id, payload, token) {
    return apiRequest(`/customers/${id}`, { method: "PUT", body: payload, token });
}

function deleteCustomer(id, token) {
    return apiRequest(`/customers/${id}`, { method: "DELETE", token });
}

export default {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
};
