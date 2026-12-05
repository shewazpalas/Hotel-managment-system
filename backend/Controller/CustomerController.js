import prisma from "../config/prisma.js";

/**
 * Fetches all customers ordered from newest to oldest.
 */
async function getCustomers(req, res) {
    try {
        const customers = await prisma.customer.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(customers);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch customers" });
    }
}

/**
 * Creates a new customer record (name and phone required).
 */
async function createCustomer(req, res) {
    const { name, email, phone, address, notes } = req.body;
    if (!name || !phone) {
        return res.status(400).json({ message: "Name and phone are required" });
    }

    try {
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
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(400).json({ message: "Email or phone already registered for another customer" });
        }
        res.status(500).json({ error: "Failed to create customer", message: error.message });
    }
}

/**
 * Updates an existing customer record by ID.
 */
async function updateCustomer(req, res) {
    const id = parseInt(req.params.id);
    const { name, email, phone, address, notes } = req.body;
    try {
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
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(400).json({ message: "Email or phone already registered" });
        }
        res.status(500).json({ error: "Failed to update customer" });
    }
}

/**
 * Deletes a customer record by ID.
 */
async function deleteCustomer(req, res) {
    const id = parseInt(req.params.id);
    try {
        await prisma.customer.delete({ where: { id } });
        res.json({ message: "Customer deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete customer" });
    }
}


export default {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
};
