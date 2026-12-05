import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import InventoryController from "../Controller/InventoryController.js";

const router = express.Router();

router.get("/inventory", authenticateToken, InventoryController.getInventoryItems);
router.post("/inventory", authenticateToken, InventoryController.createInventoryItem);
router.put("/inventory/:id", authenticateToken, InventoryController.updateInventoryItem);
router.delete("/inventory/:id", authenticateToken, InventoryController.deleteInventoryItem);

export default router;
