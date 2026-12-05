import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import ContactController from "../Controller/ContactController.js";

const router = express.Router();

router.post("/contact", ContactController.createContactMessage);
router.get("/admin/contact-messages", authenticateToken, ContactController.getContactMessages);
router.put("/admin/contact-messages/:id/read", authenticateToken, ContactController.markContactMessageRead);
router.delete("/admin/contact-messages/:id", authenticateToken, ContactController.deleteContactMessage);

export default router;
