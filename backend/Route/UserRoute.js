import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import UserController from "../Controller/UserController.js";

const router = express.Router();

const requireEmployees = roleMiddleware.requirePermission("MANAGE_EMPLOYEES");
const requirePermissions = roleMiddleware.requirePermission("MANAGE_PERMISSIONS");
const requireAdmin = roleMiddleware.requireRole("SUPER_ADMIN", "MANAGER");

router.post("/employees", authenticateToken, requireEmployees, UserController.createEmployee);
router.get("/employees", authenticateToken, requireEmployees, UserController.getEmployees);
router.put("/employees/:id", authenticateToken, requireEmployees, UserController.updateEmployee);
router.delete("/employees/:id", authenticateToken, requireEmployees, UserController.deleteEmployee);

router.get("/permissions", authenticateToken, requirePermissions, UserController.getPermissions);
router.post("/permissions", authenticateToken, requirePermissions, UserController.updatePermission);

router.get("/admin/stats", authenticateToken, requireAdmin, UserController.getAdminStats);

export default router;
