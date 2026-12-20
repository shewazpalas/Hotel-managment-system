import { createClient } from "redis";
import "dotenv/config";

const REDIS_URL = process.env.REDIS_URL;

const clientOptions = {
    url: REDIS_URL,
};

if (REDIS_URL.startsWith("rediss://") || process.env.REDIS_TLS === "true") {
    clientOptions.socket = {
        tls: true,
        rejectUnauthorized: process.env.REDIS_TLS_REJECT_UNAUTHORIZED !== "false",
    };
}

const client = createClient(clientOptions);

let connectPromise = null;
let lastErrorLoggedAt = 0;

client.on("error", (err) => {
    const now = Date.now();
    if (now - lastErrorLoggedAt > 10000) {
        console.warn("[Redis] Connection warning:", err.message);
        lastErrorLoggedAt = now;
    }
});

client.on("ready", () => {
    console.log("[Redis] Connected and ready");
});

/**
 * Opens a single Redis connection attempt and handles connection failures cleanly.
 */
const openRedisConnection = async () => {
    try {
        await client.connect();
        return true;
    } catch (err) {
        console.warn("[Redis] Failed to connect, continuing without cache:", err.message);
        connectPromise = null;
        return false;
    }
};

/**
 * Connects the shared Redis client once, failing gracefully if Redis is unavailable.
 */
const connectRedis = async () => {
    if (client.isReady) return true;
    if (!connectPromise) {
        connectPromise = openRedisConnection();
    }
    return await connectPromise;
};

/**
 * Returns whether the Redis client is currently ready for commands.
 */
const isRedisConnected = () => client.isReady;

/**
 * Gracefully closes the shared Redis connection, forcing destroy on error.
 */
const closeRedis = async () => {
    if (!client.isOpen) {
        connectPromise = null;
        return true;
    }
    try {
        await client.close();
        return true;
    } catch {
        client.destroy();
        return false;
    } finally {
        connectPromise = null;
    }
};

/**
 * Sends a raw Redis command (array or variadic arguments), returning null when offline or on error.
 */
const sendRedisCommand = async (command, ...args) => {
    const parts = Array.isArray(command) ? command : [command, ...args];
    if (!client.isReady || parts.length === 0) return null;
    try {
        return await client.sendCommand(parts.map(String));
    } catch {
        return null;
    }
};
/**
 * Reads a key from Redis and parses JSON when applicable, returning null on miss or failure.
 */
const getCache = async (key) => {
    if (!client.isReady) return null;
    try {
        const raw = await client.get(key);
        if (raw === null) return null;
        try {
            return JSON.parse(raw);
        } catch {
            return raw;
        }
    } catch {
        return null;
    }
};

/**
 * Stores a value in Redis with an optional TTL in seconds.
 */
const setCache = async (key, value, ttlSeconds) => {
    if (!client.isReady) return false;
    try {
        const serialized = typeof value === "string" ? value : JSON.stringify(value);
        if (ttlSeconds && ttlSeconds > 0) {
            await client.set(key, serialized, { EX: Math.ceil(ttlSeconds) });
        } else {
            await client.set(key, serialized);
        }
        return true;
    } catch {
        return false;
    }
};

/**
 * Deletes one or more keys from Redis.
 */
const delCache = async (...keys) => {
    const flatKeys = keys.flat().filter(Boolean);
    if (!client.isReady || flatKeys.length === 0) return false;
    try {
        await client.del(flatKeys);
        return true;
    } catch {
        return false;
    }
};

/**
 * Scans and deletes all Redis keys matching a glob pattern without blocking KEYS.
 */
const delCacheByPattern = async (pattern) => {
    if (!client.isReady || !pattern) return 0;
    let deletedCount = 0;
    try {
        for await (const keys of client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
            if (Array.isArray(keys) && keys.length > 0) {
                deletedCount += await client.del(keys);
            }
        }
        return deletedCount;
    } catch {
        return deletedCount;
    }
};

/**
 * Cache-aside helper supporting both (key, ttlSeconds, fetcher) and (key, fetcher, ttlSeconds).
 */
const withCache = async (key, ttlOrFetcher, fetcherOrTtl) => {
    const isFetcherFirst = typeof ttlOrFetcher === "function";
    const fetcher = isFetcherFirst ? ttlOrFetcher : fetcherOrTtl;
    const ttlSeconds = isFetcherFirst ? fetcherOrTtl : ttlOrFetcher;

    if (typeof fetcher !== "function") {
        throw new TypeError("withCache requires a fetcher function");
    }

    const cached = await getCache(key);
    if (cached !== null) {
        return cached;
    }

    const fresh = await fetcher();
    if (fresh !== undefined && fresh !== null) {
        await setCache(key, fresh, ttlSeconds);
    }
    return fresh;
};

/**
 * Invalidates one or more cache scopes (exact key and `scope:*` keys, or glob patterns).
 */
const invalidateScopes = async (...scopes) => {
    const flatScopes = scopes.flat().filter(Boolean);
    if (!client.isReady || flatScopes.length === 0) return 0;

    let deletedCount = 0;
    try {
        for (const scope of flatScopes) {
            if (scope.includes("*")) {
                deletedCount += await delCacheByPattern(scope);
            } else {
                deletedCount += await client.del(scope);
                deletedCount += await delCacheByPattern(`${scope}:*`);
            }
        }
        return deletedCount;
    } catch {
        return deletedCount;
    }
};

/**
 * Increments a counter key and applies an expiry window on first increment.
 */
const incrementRateLimit = async (key, windowSeconds) => {
    if (!client.isReady) return null;
    try {
        const count = await client.incr(key);
        if (count === 1) {
            await client.expire(key, windowSeconds);
        }
        return count;
    } catch {
        return null;
    }
};

/**
 * Blacklists a JWT jti/token string or decoded token object until expiration (or ttlSeconds).
 */
const blacklistToken = async (tokenOrDecoded, ttlSeconds) => {
    const jti = typeof tokenOrDecoded === "object" ? tokenOrDecoded?.jti : tokenOrDecoded;
    if (!jti || !client.isReady) return false;

    const effectiveTtl =
        ttlSeconds !== undefined
            ? ttlSeconds
            : typeof tokenOrDecoded === "object" && tokenOrDecoded?.exp
              ? tokenOrDecoded.exp - Math.floor(Date.now() / 1000)
              : undefined;

    if (effectiveTtl !== undefined && effectiveTtl <= 0) {
        return false;
    }

    return setCache(`blacklist:${jti}`, "1", effectiveTtl);
};

/**
 * Checks whether a JWT jti/token string or decoded token object is blacklisted in Redis.
 */
const isTokenBlacklisted = async (tokenOrDecoded) => {
    const jti = typeof tokenOrDecoded === "object" ? tokenOrDecoded?.jti : tokenOrDecoded;
    if (!jti || !client.isReady) return false;
    return Boolean(await getCache(`blacklist:${jti}`));
};

export default {
    connectRedis,
    isRedisConnected,
    closeRedis,
    sendRedisCommand,
    getCache,
    setCache,
    delCache,
    delCacheByPattern,
    withCache,
    invalidateScopes,
    incrementRateLimit,
    blacklistToken,
    isTokenBlacklisted,
};
