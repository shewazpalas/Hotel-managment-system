import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import MenuRequestController from "../Controller/MenuRequestController.js";

const router = express.Router();

router.get("/menu", MenuRequestController.getMenu);
router.post("/menu", authenticateToken, MenuRequestController.createMenuItem);
router.put("/menu/:id", authenticateToken, MenuRequestController.updateMenuItem);
router.delete("/menu/:id", authenticateToken, MenuRequestController.deleteMenuItem);

router.post("/menu-requests", authenticateToken, MenuRequestController.createMenuRequest);
router.get("/admin/menu-requests", authenticateToken, MenuRequestController.getAdminMenuRequests);
router.patch("/admin/menu-requests/:id/status", authenticateToken, MenuRequestController.updateMenuRequestStatus);
router.delete("/admin/menu-requests/:id", authenticateToken, MenuRequestController.deleteMenuRequest);

export default router;
