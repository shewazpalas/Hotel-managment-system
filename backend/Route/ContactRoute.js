import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import ContactController from "../Controller/ContactController.js";

const router = express.Router();
const requireMessages = roleMiddleware.requirePermission("MANAGE_MESSAGES");

router.post("/contact", ContactController.createContactMessage);
router.get("/admin/contact-messages", authenticateToken, requireMessages, ContactController.getContactMessages);
router.put("/admin/contact-messages/:id/read", authenticateToken, requireMessages, ContactController.markContactMessageRead);
router.delete("/admin/contact-messages/:id", authenticateToken, requireMessages, ContactController.deleteContactMessage);

export default router;
