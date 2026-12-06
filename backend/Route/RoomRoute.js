import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import RoomController from "../Controller/RoomController.js";

const router = express.Router();
const requireManageRooms = roleMiddleware.requirePermission("MANAGE_ROOMS");

router.get("/rooms", RoomController.getRooms);
router.post("/rooms", authenticateToken, requireManageRooms, RoomController.createRoom);
router.put("/rooms/:id", authenticateToken, requireManageRooms, RoomController.updateRoom);
router.delete("/rooms/:id", authenticateToken, requireManageRooms, RoomController.deleteRoom);

export default router;
