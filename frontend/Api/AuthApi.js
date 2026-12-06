import apiRequest from "./client.js";

function registerUser(payload) {
    return apiRequest("/register", {
        method: "POST",
        body: payload,
    });
}

function loginUser(payload) {
    return apiRequest("/login", {
        method: "POST",
        body: payload,
    });
}

function refreshToken(token) {
    return apiRequest("/refresh-token", {
        method: "POST",
        body: { refreshToken: token },
    });
}

function logoutUser(accessToken, refreshTokenValue) {
    return apiRequest("/logout", {
        method: "POST",
        token: accessToken,
        body: refreshTokenValue ? { refreshToken: refreshTokenValue } : {},
    });
}

function forgotPassword(email) {
    return apiRequest("/forgot-password", {
        method: "POST",
        body: { email },
    });
}

function resetPassword(payload) {
    return apiRequest("/reset-password", {
        method: "POST",
        body: payload,
    });
}

function getMe(token) {
    return apiRequest("/me", {
        token,
    });
}

export default {
    registerUser,
    loginUser,
    refreshToken,
    logoutUser,
    forgotPassword,
    resetPassword,
    getMe,
};
