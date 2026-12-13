import { createClient } from "redis";
import "dotenv/config";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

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
 * Connects the shared Redis client once, failing gracefully if Redis is unavailable.
 */
const connect = async () => {
    if (client.isReady) return true;
    if (!connectPromise) {
        connectPromise = client
            .connect()
            .then(() => true)
            .catch((err) => {
                console.warn("[Redis] Failed to connect, continuing without cache:", err.message);
                connectPromise = null;
                return false;
            });
    }
    return connectPromise;
}

/**
 * Returns whether the Redis client is currently ready for commands.
 */
const isReady = () => client.isReady;

/**
 * Reads a key from Redis and parses JSON when applicable, returning null on miss or failure.
 */
const get = async (key) => {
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
}

/**
 * Stores a value in Redis with an optional TTL in seconds.
 */
const set = async (key, value, ttlSeconds) => {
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
}

/**
 * Deletes one or more keys from Redis.
 */
const del = async (...keys) => {
    if (!client.isReady || keys.length === 0) return false;
    try {
        await client.del(keys);
        return true;
    } catch {
        return false;
    }
}

/**
 * Increments a counter key and applies an expiry window on first increment.
 */
const incrWithTTL = async (key, windowSeconds) => {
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
}

export default {
    client,
    connect,
    isReady,
    get,
    set,
    del,
    incrWithTTL,
};

