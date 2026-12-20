import crypto from "node:crypto";
import redis from "./redis.js";

const OTP_TTL_SECONDS = 10 * 60;
const OTP_COOLDOWN_SECONDS = 30;
const MAX_OTP_ATTEMPTS = 5;

const fallbackStore = new Map();

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const otpKey = (email) => `otp:reset:${normalizeEmail(email)}`;

const generateOtpCode = () => String(crypto.randomInt(100000, 1000000));

const hashOtp = (email, otp) =>
    crypto
        .createHash("sha256")
        .update(`${normalizeEmail(email)}:${String(otp || "").trim()}`)
        .digest("hex");

const verifyOtpHash = (expectedHash, email, otp) => {
    if (!expectedHash || !otp) return false;
    const candidate = hashOtp(email, otp);
    const expectedBuf = Buffer.from(expectedHash, "hex");
    const candidateBuf = Buffer.from(candidate, "hex");
    if (expectedBuf.length !== candidateBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, candidateBuf);
};

const getOtpRecord = async (email) => {
    const key = otpKey(email);

    if (redis.isRedisConnected()) {
        return await redis.getCache(key);
    }

    const entry = fallbackStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        fallbackStore.delete(key);
        return null;
    }
    return entry.value;
};

const saveOtp = async (email, otp) => {
    const key = otpKey(email);
    const value = {
        otpHash: hashOtp(email, otp),
        attempts: 0,
        createdAt: Date.now(),
    };

    if (redis.isRedisConnected()) {
        await redis.setCache(key, value, OTP_TTL_SECONDS);
    } else {
        fallbackStore.set(key, {
            value,
            expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
        });
    }
};

const recordFailedAttempt = async (email, record) => {
    const key = otpKey(email);
    const nextAttempts = (record.attempts || 0) + 1;

    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await deleteOtp(email);
        return { locked: true, attempts: nextAttempts };
    }

    const remainingSeconds = Math.max(
        1,
        OTP_TTL_SECONDS - Math.floor((Date.now() - record.createdAt) / 1000)
    );
    const updated = { ...record, attempts: nextAttempts };

    if (redis.isRedisConnected()) {
        await redis.setCache(key, updated, remainingSeconds);
    } else {
        fallbackStore.set(key, {
            value: updated,
            expiresAt: record.createdAt + OTP_TTL_SECONDS * 1000,
        });
    }

    return { locked: false, attempts: nextAttempts };
};

const deleteOtp = async (email) => {
    const key = otpKey(email);
    fallbackStore.delete(key);
    if (redis.isRedisConnected()) {
        await redis.delCache(key);
    }
};

const isWithinCooldown = (record) => {
    if (!record?.createdAt) return false;
    return Date.now() - record.createdAt < OTP_COOLDOWN_SECONDS * 1000;
};

export default {
    OTP_TTL_SECONDS,
    OTP_COOLDOWN_SECONDS,
    MAX_OTP_ATTEMPTS,
    normalizeEmail,
    generateOtpCode,
    verifyOtpHash,
    getOtpRecord,
    saveOtp,
    recordFailedAttempt,
    deleteOtp,
    isWithinCooldown,
};

