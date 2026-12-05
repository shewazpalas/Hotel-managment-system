import prisma from "../config/prisma.js";
import redis from "../config/redis.js";
import jwtHelper from "../config/jwt.js";

const PERMS_CACHE_TTL_SECONDS = 300;

/**
 * Verifies the Bearer JWT access token, checks Redis revocation, and loads role permissions.
 */
async function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Access token required" });

    try {
        const decoded = jwtHelper.verifyAccessToken(token);

        if (await jwtHelper.isTokenBlacklisted(decoded.jti)) {
            return res.status(401).json({ message: "Token has been revoked" });
        }

        if (decoded.role === "SUPER_ADMIN") {
            decoded.permissions = [
                "MANAGE_EMPLOYEES",
                "MANAGE_MENU",
                "MANAGE_ROOMS",
                "VIEW_SALES",
                "MANAGE_PERMISSIONS",
            ];
        } else {
            const cacheKey = `perms:${decoded.role}`;
            let permissions = await redis.get(cacheKey);
            if (!Array.isArray(permissions)) {
                const perms = await prisma.rolePermission.findMany({
                    where: { role: decoded.role },
                    select: { permission: true },
                });
                permissions = perms.map((p) => p.permission);
                await redis.set(cacheKey, permissions, PERMS_CACHE_TTL_SECONDS);
            }
            decoded.permissions = permissions;
        }

        req.user = decoded;
        req.token = token;
        next();
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
}

export default authenticateToken;
