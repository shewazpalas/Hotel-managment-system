import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import InvoiceController from "../Controller/InvoiceController.js";

const router = express.Router();

router.get("/invoices", authenticateToken, InvoiceController.getInvoices);
router.post("/invoices", authenticateToken, InvoiceController.createInvoice);
router.put("/invoices/:id/pay", authenticateToken, InvoiceController.payInvoice);

export default router;
