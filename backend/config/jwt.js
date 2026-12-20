import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import redis from "./redis.js";

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN;
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN;
const REFRESH_TTL_SECONDS = process.env.JWT_REFRESH_TTL_SECONDS;

const getAccessSecret = () => process.env.JWT_SECRET;

const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

const refreshKey = (userId, jti) => `refresh:${userId}:${jti}`;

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
        await redis.setCache(refreshKey(user.id, decodedRefresh.jti), "1", REFRESH_TTL_SECONDS);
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
    if (!redis.isRedisConnected()) return true;
    const exists = await redis.getCache(refreshKey(userId, jti));
    return Boolean(exists);
}

/**
 * Revokes a stored refresh token from Redis.
 */
const revokeRefreshToken = async (userId, jti) => {
    if (!userId || !jti) return;
    await redis.delCache(refreshKey(userId, jti));
}

/**
 * Blacklists a decoded access token in Redis until its expiration time.
 */
const blacklistToken = async (decoded) => {
    await redis.blacklistToken(decoded);
}

/**
 * Checks whether an access token jti has been blacklisted in Redis.
 */
const isTokenBlacklisted = async (jti) => {
    return redis.isTokenBlacklisted(jti);
}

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
};

