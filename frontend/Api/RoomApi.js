import apiRequest from "./client.js";

function getRooms(token) {
    return apiRequest("/rooms", { token });
}

function createRoom(payload, token) {
    return apiRequest("/rooms", { method: "POST", body: payload, token });
}

function updateRoom(id, payload, token) {
    return apiRequest(`/rooms/${id}`, { method: "PUT", body: payload, token });
}

function deleteRoom(id, token) {
    return apiRequest(`/rooms/${id}`, { method: "DELETE", token });
}

export default {
    getRooms,
    createRoom,
    updateRoom,
    deleteRoom,
};
