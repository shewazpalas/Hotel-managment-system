import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import jwtHelper from "../config/jwt.js";
import permissionsConfig from "../config/permissions.js";
import asyncHandler from "../Middleware/asyncHandler.js";
import otpHelper from "../config/otp.js";
import mailer from "../config/mailer.js";
import cookieHelper from "../config/cookies.js";

const respondWithAuthSession = async (res, user) => {
    const { accessToken, refreshToken } = await jwtHelper.issueTokenPair(user);
    const permissions = await permissionsConfig.getPermissionsForRole(user.role);
    const { password: _, ...safeUser } = user;

    cookieHelper.setAuthCookies(res, accessToken, refreshToken);
    res.json({ user: { ...safeUser, permissions } });
};

const getBearerToken = (req) => {
    const authHeader = req.headers["authorization"];
    const raw = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
    return raw && raw !== "null" && raw !== "undefined" ? raw : null;
};

/**
 * Registers a new user account, sets HttpOnly JWT cookies, and returns the user without password.
 */
const register = asyncHandler(async (req, res) => {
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

    await respondWithAuthSession(res, user);
});

/**
 * Authenticates an existing user by email and password and issues HttpOnly JWT cookies.
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid password" });
    }

    await respondWithAuthSession(res, user);
});

/**
 * Rotates a valid refresh token (from HttpOnly cookie or body) and sets fresh HttpOnly auth cookies.
 */
const refreshToken = asyncHandler(async (req, res) => {
    const cookies = cookieHelper.parseCookies(req);
    const incomingToken = cookies[cookieHelper.REFRESH_COOKIE_NAME] || req.body?.refreshToken;
    if (!incomingToken) {
        cookieHelper.clearAuthCookies(res);
        return res.status(400).json({ message: "Refresh token is required" });
    }

    let decoded;
    try {
        decoded = jwtHelper.verifyRefreshToken(incomingToken);
    } catch (error) {
        cookieHelper.clearAuthCookies(res);
        throw error;
    }

    const active = await jwtHelper.isRefreshTokenActive(decoded.id, decoded.jti);
    if (!active) {
        cookieHelper.clearAuthCookies(res);
        return res.status(401).json({ message: "Refresh token revoked or expired" });
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) {
        cookieHelper.clearAuthCookies(res);
        return res.status(404).json({ message: "User not found" });
    }

    await jwtHelper.revokeRefreshToken(decoded.id, decoded.jti);
    await respondWithAuthSession(res, user);
});

/**
 * Blacklists the caller's access token, revokes any refresh token in Redis, and clears HttpOnly auth cookies.
 */
const logout = asyncHandler(async (req, res) => {
    const cookies = cookieHelper.parseCookies(req);
    const accessToken = cookies[cookieHelper.ACCESS_COOKIE_NAME] || getBearerToken(req);
    if (accessToken) {
        try {
            const decodedAccess = jwtHelper.verifyAccessToken(accessToken);
            await jwtHelper.blacklistToken(decodedAccess);
        } catch {
            const unverified = jwt.decode(accessToken);
            await jwtHelper.blacklistToken(unverified);
        }
    }

    const incomingRefresh = cookies[cookieHelper.REFRESH_COOKIE_NAME] || req.body?.refreshToken;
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

    cookieHelper.clearAuthCookies(res);
    res.json({ message: "Logged out successfully" });
});

/**
 * Generates a 6-digit password reset OTP, stores its hash in Redis, and emails it to the user.
 */
const forgotPassword = asyncHandler(async (req, res) => {
    const normalizedEmail = otpHelper.normalizeEmail(req.body?.email);
    if (!normalizedEmail) {
        return res.status(400).json({ message: "Email is required" });
    }

    const user = await prisma.user.findFirst({
        where: { email: { equals: normalizedEmail, mode: "insensitive" } },
    });

    if (!user) {
        return res.json({
            message: "If an account exists for that email, a 6-digit verification code has been sent.",
        });
    }

    const existingRecord = await otpHelper.getOtpRecord(normalizedEmail);
    if (otpHelper.isWithinCooldown(existingRecord)) {
        return res.status(429).json({
            message: `Please wait ${otpHelper.OTP_COOLDOWN_SECONDS} seconds before requesting another code`,
        });
    }

    const otp = otpHelper.generateOtpCode();
    await otpHelper.saveOtp(normalizedEmail, otp);

    try {
        const mailResult = await mailer.sendPasswordResetOtpEmail(user.email, otp);
        if (mailResult.fallback) {
            return res.json({
                message:
                    "Verification code generated (SMTP not configured yet — check backend terminal for your 6-digit code).",
            });
        }
    } catch (error) {
        await otpHelper.deleteOtp(normalizedEmail);
        throw error;
    }

    res.json({
        message: "If an account exists for that email, a 6-digit verification code has been sent.",
    });
});

/**
 * Verifies a single-use 6-digit OTP (with attempt limit) and updates the user's password.
 */
const resetPassword = asyncHandler(async (req, res) => {
    const normalizedEmail = otpHelper.normalizeEmail(req.body?.email);
    const otp = String(req.body?.otp || "").trim();
    const { newPassword } = req.body || {};

    if (!normalizedEmail || !otp || !newPassword) {
        return res.status(400).json({
            message: "Email, 6-digit code, and new password are required",
        });
    }

    if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Verification code must be 6 digits" });
    }

    if (String(newPassword).length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const record = await otpHelper.getOtpRecord(normalizedEmail);
    if (!record) {
        return res.status(400).json({ message: "Verification code is invalid or expired" });
    }

    const isValid = otpHelper.verifyOtpHash(record.otpHash, normalizedEmail, otp);
    if (!isValid) {
        const attemptState = await otpHelper.recordFailedAttempt(normalizedEmail, record);
        if (attemptState.locked) {
            return res.status(400).json({
                message: "Too many incorrect attempts. Please request a new verification code.",
            });
        }
        return res.status(400).json({ message: "Invalid verification code" });
    }

    const user = await prisma.user.findFirst({
        where: { email: { equals: normalizedEmail, mode: "insensitive" } },
    });
    if (!user) {
        await otpHelper.deleteOtp(normalizedEmail);
        return res.status(404).json({ message: "User not found" });
    }

    const encryptedPassword = bcrypt.hashSync(newPassword, 10);

    await prisma.user.update({
        where: { id: user.id },
        data: { password: encryptedPassword },
    });

    await otpHelper.deleteOtp(normalizedEmail);

    res.json({ message: "Password has been reset successfully" });
});

/**
 * Returns the authenticated user's profile and live role permissions.
 */
const getMe = asyncHandler(async (req, res) => {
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
});

export default {
    register,
    login,
    refreshToken,
    logout,
    forgotPassword,
    resetPassword,
    getMe,
};
