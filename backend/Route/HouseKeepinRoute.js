import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import HouseKeepingController from "../Controller/HouseKeepingController.js";

const router = express.Router();

router.get("/housekeeping", authenticateToken, HouseKeepingController.getHousekeepingTasks);
router.post("/housekeeping", authenticateToken, HouseKeepingController.createHousekeepingTask);
router.put("/housekeeping/:id", authenticateToken, HouseKeepingController.updateHousekeepingTask);
router.delete("/housekeeping/:id", authenticateToken, HouseKeepingController.deleteHousekeepingTask);

export default router;
