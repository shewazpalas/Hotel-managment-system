import apiRequest from "./client.js";

function sendContactMessage(payload) {
    return apiRequest("/contact", { method: "POST", body: payload });
}

function getContactMessages(token) {
    return apiRequest("/admin/contact-messages", { token });
}

function markContactMessageRead(id, token) {
    return apiRequest(`/admin/contact-messages/${id}/read`, { method: "PUT", token });
}

function deleteContactMessage(id, token) {
    return apiRequest(`/admin/contact-messages/${id}`, { method: "DELETE", token });
}

export default {
    sendContactMessage,
    getContactMessages,
    markContactMessageRead,
    deleteContactMessage,
};
