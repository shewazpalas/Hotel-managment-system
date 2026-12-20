import prisma from "./prisma.js";
import redis from "./redis.js";

const PERMS_CACHE_TTL_SECONDS = 300;

const STAFF_ROLES = ["SUPER_ADMIN", "MANAGER", "WAITER", "CHEF", "CASHIER"];
const ADMIN_ROLES = ["SUPER_ADMIN", "MANAGER"];

const ALL_PERMISSIONS = [
    "MANAGE_EMPLOYEES",
    "MANAGE_MENU",
    "MANAGE_ROOMS",
    "VIEW_SALES",
    "MANAGE_PERMISSIONS",
    "MANAGE_BOOKINGS",
    "MANAGE_CUSTOMERS",
    "MANAGE_HOUSEKEEPING",
    "MANAGE_INVENTORY",
    "MANAGE_INVOICES",
    "MANAGE_MESSAGES",
];

const DEFAULT_ROLE_PERMISSIONS = {
    MANAGER: [
        "MANAGE_EMPLOYEES",
        "MANAGE_MENU",
        "MANAGE_ROOMS",
        "VIEW_SALES",
        "MANAGE_BOOKINGS",
        "MANAGE_CUSTOMERS",
        "MANAGE_HOUSEKEEPING",
        "MANAGE_INVENTORY",
        "MANAGE_INVOICES",
        "MANAGE_MESSAGES",
    ],
    WAITER: ["MANAGE_BOOKINGS", "MANAGE_CUSTOMERS", "MANAGE_HOUSEKEEPING"],
    CHEF: ["MANAGE_MENU", "MANAGE_INVENTORY"],
    CASHIER: ["VIEW_SALES", "MANAGE_INVOICES", "MANAGE_CUSTOMERS"],
};

/**
 * Fetches permissions for a role using Redis cache with PostgreSQL fallback.
 */
const getPermissionsForRole = async (role) => {
    if (!role || role === "USER") {
        return [];
    }

    if (role === "SUPER_ADMIN") {
        return [...ALL_PERMISSIONS];
    }

    const cacheKey = `perms:${role}`;
    const cached = await redis.getCache(cacheKey);
    if (Array.isArray(cached)) {
        return cached;
    }

    const perms = await prisma.rolePermission.findMany({
        where: { role },
        select: { permission: true },
    });
    const list = perms.map((p) => p.permission);
    await redis.setCache(cacheKey, list, PERMS_CACHE_TTL_SECONDS);
    return list;
}

/**
 * Invalidates the cached permissions entry for a role in Redis.
 */
const invalidateRolePermissionsCache = async (role) => {
    if (!role) return;
    await redis.delCache(`perms:${role}`);
}

export default {
    STAFF_ROLES,
    ADMIN_ROLES,
    ALL_PERMISSIONS,
    DEFAULT_ROLE_PERMISSIONS,
    getPermissionsForRole,
    invalidateRolePermissionsCache,
};

