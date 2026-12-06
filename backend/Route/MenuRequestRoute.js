import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import MenuRequestController from "../Controller/MenuRequestController.js";

const router = express.Router();
const requireManageMenu = roleMiddleware.requirePermission("MANAGE_MENU");

router.get("/menu", MenuRequestController.getMenu);
router.post("/menu", authenticateToken, requireManageMenu, MenuRequestController.createMenuItem);
router.put("/menu/:id", authenticateToken, requireManageMenu, MenuRequestController.updateMenuItem);
router.delete("/menu/:id", authenticateToken, requireManageMenu, MenuRequestController.deleteMenuItem);

router.post("/menu-requests", authenticateToken, MenuRequestController.createMenuRequest);
router.get(
    "/admin/menu-requests",
    authenticateToken,
    requireManageMenu,
    MenuRequestController.getAdminMenuRequests
);
router.patch(
    "/admin/menu-requests/:id/status",
    authenticateToken,
    requireManageMenu,
    MenuRequestController.updateMenuRequestStatus
);
router.delete(
    "/admin/menu-requests/:id",
    authenticateToken,
    requireManageMenu,
    MenuRequestController.deleteMenuRequest
);

export default router;
