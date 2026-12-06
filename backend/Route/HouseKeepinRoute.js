import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import HouseKeepingController from "../Controller/HouseKeepingController.js";

const router = express.Router();
const requireHousekeeping = roleMiddleware.requirePermission("MANAGE_HOUSEKEEPING");

router.get("/housekeeping", authenticateToken, requireHousekeeping, HouseKeepingController.getHousekeepingTasks);
router.post("/housekeeping", authenticateToken, requireHousekeeping, HouseKeepingController.createHousekeepingTask);
router.put("/housekeeping/:id", authenticateToken, requireHousekeeping, HouseKeepingController.updateHousekeepingTask);
router.delete("/housekeeping/:id", authenticateToken, requireHousekeeping, HouseKeepingController.deleteHousekeepingTask);

export default router;
