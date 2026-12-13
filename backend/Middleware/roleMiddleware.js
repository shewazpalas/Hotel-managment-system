/**
 * Middleware factory enforcing that the authenticated user's role is in allowedRoles.
 */
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Authentication required" });
        }
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Forbidden: Requires role ${allowedRoles.join(" or ")}`,
            });
        }
        next();
    };
}

/**
 * Middleware factory enforcing that the user has at least one required permission (SUPER_ADMIN always allowed).
 */
const requirePermission = (...requiredPermissions) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Authentication required" });
        }
        if (req.user.role === "SUPER_ADMIN") {
            return next();
        }
        const userPermissions = Array.isArray(req.user.permissions) ? req.user.permissions : [];
        const hasPermission = requiredPermissions.some((perm) => userPermissions.includes(perm));
        if (!hasPermission) {
            return res.status(403).json({
                message: `Forbidden: Requires ${requiredPermissions.join(" or ")} permission`,
            });
        }
        next();
    };
}

export default {
    requireRole,
    requirePermission,
};

