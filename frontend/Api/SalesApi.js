import apiRequest from "./client.js";

function createSale(payload, token) {
    return apiRequest("/sales", { method: "POST", body: payload, token });
}

function getSales(token) {
    return apiRequest("/sales", { token });
}

export default {
    createSale,
    getSales,
};
