import prisma from "../config/prisma.js";

/**
 * Fetches all inventory items ordered alphabetically by name.
 */
async function getInventoryItems(req, res) {
    try {
        const items = await prisma.inventoryItem.findMany({
            orderBy: { name: "asc" },
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch inventory items" });
    }
}

/**
 * Creates a new inventory item.
 */
async function createInventoryItem(req, res) {
    const { name, category, quantity, unit, reorderLevel } = req.body;
    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to create inventory item" });
    }
}

/**
 * Updates an existing inventory item by ID.
 */
async function updateInventoryItem(req, res) {
    const id = parseInt(req.params.id);
    const { name, category, quantity, unit, reorderLevel } = req.body;
    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to update inventory item" });
    }
}

/**
 * Deletes an inventory item by ID.
 */
async function deleteInventoryItem(req, res) {
    const id = parseInt(req.params.id);
    try {
        await prisma.inventoryItem.delete({ where: { id } });
        res.json({ message: "Item deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete item" });
    }
}


export default {
    getInventoryItems,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
};
