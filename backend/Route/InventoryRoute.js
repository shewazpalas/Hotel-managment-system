import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import InventoryController from "../Controller/InventoryController.js";

const router = express.Router();
const requireInventory = roleMiddleware.requirePermission("MANAGE_INVENTORY");

router.get("/inventory", authenticateToken, requireInventory, InventoryController.getInventoryItems);
router.post("/inventory", authenticateToken, requireInventory, InventoryController.createInventoryItem);
router.put("/inventory/:id", authenticateToken, requireInventory, InventoryController.updateInventoryItem);
router.delete("/inventory/:id", authenticateToken, requireInventory, InventoryController.deleteInventoryItem);

export default router;
