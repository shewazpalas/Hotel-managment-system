import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import SalesController from "../Controller/SalesController.js";

const router = express.Router();

router.post("/sales", authenticateToken, SalesController.createSale);
router.get("/sales", authenticateToken, SalesController.getSales);

export default router;
