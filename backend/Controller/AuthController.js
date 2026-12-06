import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import jwtHelper from "../config/jwt.js";
import permissionsConfig from "../config/permissions.js";

/**
 * Registers a new user account and returns the user without password plus JWT tokens.
 */
async function register(req, res) {
    try {
        const { name, email, phone, password, role } = req.body;
        const encryptedPassword = bcrypt.hashSync(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                phone,
                password: encryptedPassword,
                role: role || "USER",
            },
        });

        const { accessToken, refreshToken } = await jwtHelper.issueTokenPair(user);
        const permissions = await permissionsConfig.getPermissionsForRole(user.role);
        const { password: _, ...safeUser } = user;

        res.json({ user: { ...safeUser, permissions }, token: accessToken, refreshToken });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(400).json({ message: "Email or phone number already in use" });
        }
        console.error("[Auth] Registration error:", {
            code: error.code,
            message: error.message,
            cause: error.cause,
        });
        res.status(500).json({
            message: "Registration failed",
            error: error.cause?.message || error.message,
        });
    }
}

/**
 * Authenticates an existing user by email and password and issues access + refresh JWT tokens.
 */
async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isPasswordValid = bcrypt.compareSync(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        const { accessToken, refreshToken } = await jwtHelper.issueTokenPair(user);
        const permissions = await permissionsConfig.getPermissionsForRole(user.role);
        const { password: _, ...safeUser } = user;

        res.json({ user: { ...safeUser, permissions }, token: accessToken, refreshToken });
    } catch (error) {
        console.error("[Auth] Login error:", {
            code: error.code,
            message: error.message,
            cause: error.cause,
        });
        res.status(500).json({
            message: "Login failed",
            error: error.cause?.message || error.message,
        });
    }
}

/**
 * Rotates a valid refresh token and issues a fresh access + refresh token pair.
 */
async function refreshToken(req, res) {
    const { refreshToken: incomingToken } = req.body || {};
    if (!incomingToken) {
        return res.status(400).json({ message: "Refresh token is required" });
    }

    try {
        const decoded = jwtHelper.verifyRefreshToken(incomingToken);
        const active = await jwtHelper.isRefreshTokenActive(decoded.id, decoded.jti);
        if (!active) {
            return res.status(401).json({ message: "Refresh token revoked or expired" });
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        await jwtHelper.revokeRefreshToken(decoded.id, decoded.jti);
        const tokens = await jwtHelper.issueTokenPair(user);
        const permissions = await permissionsConfig.getPermissionsForRole(user.role);
        const { password: _, ...safeUser } = user;

        res.json({
            user: { ...safeUser, permissions },
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
        });
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired refresh token" });
    }
}

/**
 * Blacklists the caller's access token and revokes any provided refresh token in Redis.
 */
async function logout(req, res) {
    try {
        const authHeader = req.headers["authorization"];
        const accessToken = authHeader && authHeader.split(" ")[1];
        if (accessToken) {
            try {
                const decodedAccess = jwtHelper.verifyAccessToken(accessToken);
                await jwtHelper.blacklistToken(decodedAccess);
            } catch {
                const unverified = jwt.decode(accessToken);
                await jwtHelper.blacklistToken(unverified);
            }
        }

        const { refreshToken: incomingRefresh } = req.body || {};
        if (incomingRefresh) {
            try {
                const decodedRefresh = jwtHelper.verifyRefreshToken(incomingRefresh);
                await jwtHelper.revokeRefreshToken(decodedRefresh.id, decodedRefresh.jti);
            } catch {
                const unverifiedRefresh = jwt.decode(incomingRefresh);
                if (unverifiedRefresh?.id && unverifiedRefresh?.jti) {
                    await jwtHelper.revokeRefreshToken(unverifiedRefresh.id, unverifiedRefresh.jti);
                }
            }
        }

        res.json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(500).json({ message: "Logout failed", error: error.message });
    }
}

/**
 * Generates a short-lived password reset token for a registered user email.
 */
async function forgotPassword(req, res) {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const resetToken = jwtHelper.signResetToken(user.id);

        res.json({
            message: "Password reset token generated (mock email)",
            resetToken,
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to process forgot password", error: error.message });
    }
}

/**
 * Verifies a password reset token, ensures single use via Redis, and updates the password.
 */
async function resetPassword(req, res) {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
    }

    try {
        const decoded = jwtHelper.verifyResetToken(token);

        if (await jwtHelper.isTokenBlacklisted(decoded.jti)) {
            return res.status(400).json({ message: "Reset token has already been used" });
        }

        const encryptedPassword = bcrypt.hashSync(newPassword, 10);

        await prisma.user.update({
            where: { id: decoded.id },
            data: { password: encryptedPassword },
        });

        await jwtHelper.blacklistToken(decoded);

        res.json({ message: "Password has been reset successfully" });
    } catch (err) {
        res.status(400).json({ message: "Invalid or expired reset token" });
    }
}

/**
 * Returns the authenticated user's profile and live role permissions.
 */
async function getMe(req, res) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const permissions = await permissionsConfig.getPermissionsForRole(user.role);
        res.json({ ...user, permissions });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch profile", error: error.message });
    }
}

export default {
    register,
    login,
    refreshToken,
    logout,
    forgotPassword,
    resetPassword,
    getMe,
};
