import jwtHelper from "../config/jwt.js";
import permissionsConfig from "../config/permissions.js";
import cookieHelper from "../config/cookies.js";

/**
 * Verifies the JWT access token from HttpOnly cookie or Bearer header, checks Redis revocation, and loads role permissions.
 */
const authenticateToken = async (req, res, next) => {
    const cookies = cookieHelper.parseCookies(req);
    const authHeader = req.headers["authorization"];
    const bearerRaw = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
    const bearerToken =
        bearerRaw && bearerRaw !== "null" && bearerRaw !== "undefined" ? bearerRaw : null;
    const token = cookies[cookieHelper.ACCESS_COOKIE_NAME] || bearerToken;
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
