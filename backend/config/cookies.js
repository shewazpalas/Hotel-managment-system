const ACCESS_COOKIE_NAME = "accessToken";
const REFRESH_COOKIE_NAME = "refreshToken";

const ACCESS_FALLBACK_MS = 15 * 60 * 1000;
const REFRESH_FALLBACK_MS = 7 * 24 * 60 * 60 * 1000;

const UNIT_MS = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
};

const parseDurationMs = (value, fallbackMs) => {
    if (value === undefined || value === null || value === "") {
        return fallbackMs;
    }

    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        return value * 1000;
    }

    const trimmed = String(value).trim();
    if (/^\d+$/.test(trimmed)) {
        const seconds = Number(trimmed);
        return seconds > 0 ? seconds * 1000 : fallbackMs;
    }

    const match = trimmed.match(/^(\d+)\s*(ms|s|m|h|d|w)$/i);
    if (!match) {
        return fallbackMs;
    }

    const amount = Number(match[1]);
    const multiplier = UNIT_MS[match[2].toLowerCase()];
    return amount > 0 && multiplier ? amount * multiplier : fallbackMs;
};

const getSameSite = () => {
    const raw = String(process.env.COOKIE_SAME_SITE || "lax").trim().toLowerCase();
    return ["strict", "lax", "none"].includes(raw) ? raw : "lax";
};

const isSecureCookie = (sameSite) => {
    if (sameSite === "none") return true;
    if (process.env.COOKIE_SECURE === "true") return true;
    if (process.env.COOKIE_SECURE === "false") return false;
    return process.env.NODE_ENV === "production";
};

const getBaseCookieOptions = () => {
    const sameSite = getSameSite();
    return {
        httpOnly: true,
        secure: isSecureCookie(sameSite),
        sameSite,
        path: "/",
    };
};

/**
 * Parses the incoming Cookie header string into a key/value map without external dependencies.
 */
const parseCookies = (req) => {
    const header = req?.headers?.cookie;
    if (!header || typeof header !== "string") {
        return {};
    }

    const cookies = {};
    for (const pair of header.split(";")) {
        const idx = pair.indexOf("=");
        if (idx === -1) continue;
        const name = pair.slice(0, idx).trim();
        const rawValue = pair.slice(idx + 1).trim();
        if (!name) continue;
        try {
            cookies[name] = decodeURIComponent(rawValue);
        } catch {
            cookies[name] = rawValue;
        }
    }

    return cookies;
};

/**
 * Sets HttpOnly access and refresh JWT cookies on the response.
 */
const setAuthCookies = (res, accessToken, refreshToken) => {
    const baseOptions = getBaseCookieOptions();
    const accessMaxAge = parseDurationMs(process.env.JWT_ACCESS_EXPIRES_IN, ACCESS_FALLBACK_MS);
    const refreshMaxAge = process.env.JWT_REFRESH_TTL_SECONDS
        ? parseDurationMs(process.env.JWT_REFRESH_TTL_SECONDS, REFRESH_FALLBACK_MS)
        : parseDurationMs(process.env.JWT_REFRESH_EXPIRES_IN, REFRESH_FALLBACK_MS);

    if (accessToken) {
        res.cookie(ACCESS_COOKIE_NAME, accessToken, {
            ...baseOptions,
            maxAge: accessMaxAge,
        });
    }

    if (refreshToken) {
        res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
            ...baseOptions,
            maxAge: refreshMaxAge,
        });
    }
};

/**
 * Clears HttpOnly access and refresh JWT cookies from the browser.
 */
const clearAuthCookies = (res) => {
    const baseOptions = getBaseCookieOptions();
    res.clearCookie(ACCESS_COOKIE_NAME, baseOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, baseOptions);
};

export default {
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    parseCookies,
    setAuthCookies,
    clearAuthCookies,
};

