import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import redis from "./redis.js";

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const getAccessSecret = () => process.env.JWT_SECRET;

const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

const refreshKey = (userId, jti) => `refresh:${userId}:${jti}`;

const blacklistKey = (jti) => `blacklist:${jti}`;

/**
 * Signs a short-lived JWT access token with a unique jti claim.
 */
const signAccessToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role,
            jti: crypto.randomUUID(),
            type: "access",
        },
        getAccessSecret(),
        { expiresIn: ACCESS_EXPIRES_IN }
    );
}

/**
 * Signs a refresh JWT token with a unique jti claim.
 */
const signRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            jti: crypto.randomUUID(),
            type: "refresh",
        },
        getRefreshSecret(),
        { expiresIn: REFRESH_EXPIRES_IN }
    );
}

/**
 * Issues an access + refresh token pair and records the refresh token jti in Redis.
 */
const issueTokenPair = async (user) => {
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    const decodedRefresh = jwt.decode(refreshToken);

    if (decodedRefresh?.jti) {
        await redis.set(refreshKey(user.id, decodedRefresh.jti), "1", REFRESH_TTL_SECONDS);
    }

    return { accessToken, refreshToken };
}

/**
 * Verifies an access token and rejects refresh or password-reset tokens.
 */
const verifyAccessToken = (token) => {
    const decoded = jwt.verify(token, getAccessSecret());
    if (decoded.type === "refresh" || decoded.intent === "password-reset") {
        throw new Error("Invalid access token type");
    }
    return decoded;
}

/**
 * Verifies a refresh token signature and ensures its type is refresh.
 */
const verifyRefreshToken = (token) => {
    try {
        const decoded = jwt.verify(token, getRefreshSecret());
        if (decoded.type !== "refresh" || !decoded.jti) {
            throw new Error("Invalid refresh token");
        }
        return decoded;
    } catch {
        const err = new Error("Invalid or expired refresh token");
        err.statusCode = 403;
        throw err;
    }
};

/**
 * Checks whether a refresh token jti is active in Redis (returns true when Redis is offline).
 */
const isRefreshTokenActive = async (userId, jti) => {
    if (!redis.isReady()) return true;
    const exists = await redis.get(refreshKey(userId, jti));
    return Boolean(exists);
}

/**
 * Revokes a stored refresh token from Redis.
 */
const revokeRefreshToken = async (userId, jti) => {
    if (!userId || !jti) return;
    await redis.del(refreshKey(userId, jti));
}

/**
 * Blacklists a decoded access token in Redis until its expiration time.
 */
const blacklistToken = async (decoded) => {
    if (!decoded?.jti || !decoded?.exp) return;
    const remainingSeconds = decoded.exp - Math.floor(Date.now() / 1000);
    if (remainingSeconds > 0) {
        await redis.set(blacklistKey(decoded.jti), "1", remainingSeconds);
    }
}

/**
 * Checks whether an access token jti has been blacklisted in Redis.
 */
const isTokenBlacklisted = async (jti) => {
    if (!jti || !redis.isReady()) return false;
    const blacklisted = await redis.get(blacklistKey(jti));
    return Boolean(blacklisted);
}

/**
 * Signs a 15-minute password-reset token.
 */
const signResetToken = (userId) => {
    return jwt.sign(
        { id: userId, intent: "password-reset", jti: crypto.randomUUID() },
        getAccessSecret(),
        { expiresIn: "15m" }
    );
}

/**
 * Verifies a password-reset token and ensures its intent is password-reset.
 */
const verifyResetToken = (token) => {
    try {
        const decoded = jwt.verify(token, getAccessSecret());
        if (decoded.intent !== "password-reset") {
            throw new Error("Invalid token intent");
        }
        return decoded;
    } catch {
        const err = new Error("Invalid or expired reset token");
        err.statusCode = 400;
        throw err;
    }
};

export default {
    signAccessToken,
    signRefreshToken,
    issueTokenPair,
    verifyAccessToken,
    verifyRefreshToken,
    isRefreshTokenActive,
    revokeRefreshToken,
    blacklistToken,
    isTokenBlacklisted,
    signResetToken,
    verifyResetToken,
};

