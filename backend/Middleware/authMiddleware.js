import jwtHelper from "../config/jwt.js";
import permissionsConfig from "../config/permissions.js";

/**
 * Verifies the Bearer JWT access token, checks Redis revocation, and loads role permissions.
 */
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Access token required" });

    try {
        const decoded = jwtHelper.verifyAccessToken(token);

        if (await jwtHelper.isTokenBlacklisted(decoded.jti)) {
            return res.status(401).json({ message: "Token has been revoked" });
        }

        decoded.permissions = await permissionsConfig.getPermissionsForRole(decoded.role);
        req.user = decoded;
        req.token = token;
        next();
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
}

export default authenticateToken;
