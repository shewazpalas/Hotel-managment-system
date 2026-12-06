import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import SalesController from "../Controller/SalesController.js";

const router = express.Router();

const requireStaff = roleMiddleware.requireRole("SUPER_ADMIN", "MANAGER", "WAITER", "CHEF", "CASHIER");
const requireViewSales = roleMiddleware.requirePermission("VIEW_SALES");

router.post("/sales", authenticateToken, requireStaff, SalesController.createSale);
router.get("/sales", authenticateToken, requireViewSales, SalesController.getSales);

export default router;
