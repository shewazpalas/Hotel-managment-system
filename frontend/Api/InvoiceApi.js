import apiRequest from "./client.js";

function getInvoices(token) {
    return apiRequest("/invoices", { token });
}

function createInvoice(payload, token) {
    return apiRequest("/invoices", { method: "POST", body: payload, token });
}

function payInvoice(id, payload, token) {
    return apiRequest(`/invoices/${id}/pay`, { method: "PUT", body: payload, token });
}

export default {
    getInvoices,
    createInvoice,
    payInvoice,
};
