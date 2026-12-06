import express from "express";
import AuthController from "../Controller/AuthController.js";
import authenticateToken from "../Middleware/authMiddleware.js";
import createRateLimiter from "../Middleware/rateLimitMiddleware.js";

const router = express.Router();

const authLimiter = createRateLimiter({
    windowSeconds: 60,
    maxRequests: 20,
    keyPrefix: "rl:auth",
    message: "Too many authentication attempts. Please try again in a minute.",
});

const resetLimiter = createRateLimiter({
    windowSeconds: 300,
    maxRequests: 10,
    keyPrefix: "rl:reset",
    message: "Too many password reset requests. Please try again later.",
});

router.post("/register", authLimiter, AuthController.register);
router.post("/login", authLimiter, AuthController.login);
router.post("/refresh-token", AuthController.refreshToken);
router.post("/logout", AuthController.logout);
router.post("/forgot-password", resetLimiter, AuthController.forgotPassword);
router.post("/reset-password", resetLimiter, AuthController.resetPassword);
router.get("/me", authenticateToken, AuthController.getMe);

export default router;
