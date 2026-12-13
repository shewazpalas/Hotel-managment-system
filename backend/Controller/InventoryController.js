import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Fetches all inventory items ordered alphabetically by name.
 */
const getInventoryItems = asyncHandler(async (req, res) => {
    const items = await prisma.inventoryItem.findMany({
        orderBy: { name: "asc" },
    });
    res.json(items);
});

/**
 * Creates a new inventory item.
 */
const createInventoryItem = asyncHandler(async (req, res) => {
    const { name, category, quantity, unit, reorderLevel } = req.body;
    const item = await prisma.inventoryItem.create({
        data: {
            name,
            category,
            quantity: parseInt(quantity),
            unit,
            reorderLevel: parseInt(reorderLevel),
        },
    });
    res.status(201).json(item);
});

/**
 * Updates an existing inventory item by ID.
 */
const updateInventoryItem = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, category, quantity, unit, reorderLevel } = req.body;
    const item = await prisma.inventoryItem.update({
        where: { id },
        data: {
            name,
            category,
            quantity: parseInt(quantity),
            unit,
            reorderLevel: parseInt(reorderLevel),
        },
    });
    res.json(item);
});

/**
 * Deletes an inventory item by ID.
 */
const deleteInventoryItem = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    await prisma.inventoryItem.delete({ where: { id } });
    res.json({ message: "Item deleted successfully" });
});

export default {
    getInventoryItems,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
};
