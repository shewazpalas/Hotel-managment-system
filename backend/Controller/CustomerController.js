import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Fetches all customers ordered from newest to oldest.
 */
const getCustomers = asyncHandler(async (req, res) => {
    const customers = await prisma.customer.findMany({
        orderBy: { createdAt: "desc" },
    });
    res.json(customers);
});

/**
 * Creates a new customer record (name and phone required).
 */
const createCustomer = asyncHandler(async (req, res) => {
    const { name, email, phone, address, notes } = req.body;
    if (!name || !phone) {
        return res.status(400).json({ message: "Name and phone are required" });
    }

    const customer = await prisma.customer.create({
        data: {
            name,
            email: email || null,
            phone,
            address: address || null,
            notes: notes || null,
        },
    });
    res.status(201).json(customer);
});

/**
 * Updates an existing customer record by ID.
 */
const updateCustomer = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, email, phone, address, notes } = req.body;
    const customer = await prisma.customer.update({
        where: { id },
        data: {
            name,
            email: email || null,
            phone,
            address: address || null,
            notes: notes || null,
        },
    });
    res.json(customer);
});

/**
 * Deletes a customer record by ID.
 */
const deleteCustomer = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    await prisma.customer.delete({ where: { id } });
    res.json({ message: "Customer deleted successfully" });
});

export default {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
};
