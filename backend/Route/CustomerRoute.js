import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import CustomerController from "../Controller/CustomerController.js";

const router = express.Router();
const requireManageCustomers = roleMiddleware.requirePermission("MANAGE_CUSTOMERS");

router.get("/customers", authenticateToken, requireManageCustomers, CustomerController.getCustomers);
router.post("/customers", authenticateToken, requireManageCustomers, CustomerController.createCustomer);
router.put("/customers/:id", authenticateToken, requireManageCustomers, CustomerController.updateCustomer);
router.delete("/customers/:id", authenticateToken, requireManageCustomers, CustomerController.deleteCustomer);

export default router;
