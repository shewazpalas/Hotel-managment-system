import redis from "../config/redis.js";

/**
 * Creates a Redis-backed rate limiting middleware that fails open if Redis is offline.
 */
const createRateLimiter = (options = {}) => {
    const {
        windowSeconds = 60,
        maxRequests = 20,
        keyPrefix = "rl",
        message = "Too many requests, please try again later",
    } = options || {};

    return async (req, res, next) => {
        const identifier = req.ip || req.socket?.remoteAddress || "unknown";
        const key = `${keyPrefix}:${identifier}`;
        const count = await redis.incrementRateLimit(key, windowSeconds);

        if (count === null) {
            return next();
        }

        res.setHeader("X-RateLimit-Limit", String(maxRequests));
        res.setHeader("X-RateLimit-Remaining", String(Math.max(0, maxRequests - count)));

        if (count > maxRequests) {
            return res.status(429).json({ message });
        }

        next();
    };
};

export default createRateLimiter;
