import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import UserController from "../Controller/UserController.js";

const router = express.Router();

router.post("/employees", authenticateToken, UserController.createEmployee);
router.get("/employees", authenticateToken, UserController.getEmployees);
router.put("/employees/:id", authenticateToken, UserController.updateEmployee);
router.delete("/employees/:id", authenticateToken, UserController.deleteEmployee);

router.get("/permissions", authenticateToken, UserController.getPermissions);
router.post("/permissions", authenticateToken, UserController.updatePermission);

router.get("/admin/stats", authenticateToken, UserController.getAdminStats);

export default router;
