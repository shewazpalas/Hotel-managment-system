import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import CustomerController from "../Controller/CustomerController.js";

const router = express.Router();

router.get("/customers", authenticateToken, CustomerController.getCustomers);
router.post("/customers", authenticateToken, CustomerController.createCustomer);
router.put("/customers/:id", authenticateToken, CustomerController.updateCustomer);
router.delete("/customers/:id", authenticateToken, CustomerController.deleteCustomer);

export default router;
