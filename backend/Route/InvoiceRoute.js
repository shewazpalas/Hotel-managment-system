import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import InvoiceController from "../Controller/InvoiceController.js";

const router = express.Router();
const requireInvoices = roleMiddleware.requirePermission("MANAGE_INVOICES");

router.get("/invoices", authenticateToken, requireInvoices, InvoiceController.getInvoices);
router.post("/invoices", authenticateToken, requireInvoices, InvoiceController.createInvoice);
router.put("/invoices/:id/pay", authenticateToken, requireInvoices, InvoiceController.payInvoice);

export default router;
