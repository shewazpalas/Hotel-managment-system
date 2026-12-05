import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import RoomController from "../Controller/RoomController.js";

const router = express.Router();

router.get("/rooms", RoomController.getRooms);
router.post("/rooms", authenticateToken, RoomController.createRoom);
router.put("/rooms/:id", authenticateToken, RoomController.updateRoom);
router.delete("/rooms/:id", authenticateToken, RoomController.deleteRoom);

export default router;
