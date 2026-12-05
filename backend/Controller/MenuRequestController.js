import prisma from "../config/prisma.js";
import redis from "../config/redis.js";

const MENU_CACHE_KEY = "cache:menu";
const CACHE_TTL_SECONDS = 60;

/**
 * Fetches all available menu items.
 */
async function getMenu(req, res) {
    try {
        const cached = await redis.get(MENU_CACHE_KEY);
        if (cached) {
            return res.json(cached);
        }

        const menu = await prisma.menuItem.findMany({
            where: { isAvailable: true },
        });
        await redis.set(MENU_CACHE_KEY, menu, CACHE_TTL_SECONDS);
        res.json(menu);
    } catch (error) {
        console.error("[Menu] Fetch error:", error);
        res.status(500).json({ error: "Failed to fetch menu items", message: error.message });
    }
}

/**
 * Creates a new menu item (requires MANAGE_MENU permission).
 */
async function createMenuItem(req, res) {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { name, description, price, category, imageUrl, isAvailable } = req.body;
    try {
        const item = await prisma.menuItem.create({
            data: { name, description, price: parseFloat(price), category, imageUrl, isAvailable },
        });
        await redis.del(MENU_CACHE_KEY);
        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ error: "Failed to create menu item" });
    }
}

/**
 * Updates an existing menu item (requires MANAGE_MENU permission).
 */
async function updateMenuItem(req, res) {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const id = parseInt(req.params.id);
    const { name, description, price, category, imageUrl, isAvailable } = req.body;
    try {
        const item = await prisma.menuItem.update({
            where: { id },
            data: { name, description, price: parseFloat(price), category, imageUrl, isAvailable },
        });
        await redis.del(MENU_CACHE_KEY);
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: "Failed to update menu item" });
    }
}

/**
 * Soft-deletes a menu item by marking it unavailable (requires MANAGE_MENU permission).
 */
async function deleteMenuItem(req, res) {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_MENU permission" });
    }

    try {
        await prisma.menuItem.update({
            where: { id: parseInt(req.params.id) },
            data: { isAvailable: false },
        });
        await redis.del(MENU_CACHE_KEY);
        res.json({ message: "Menu item removed" });
    } catch (error) {
        res.status(500).json({ error: "Failed to remove menu item" });
    }
}

/**
 * Creates a customer menu request along with its requested line items.
 */
async function createMenuRequest(req, res) {
    const { items, totalAmount } = req.body;
    try {
        const menuRequest = await prisma.menuRequest.create({
            data: {
                userId: req.user.id,
                totalAmount: parseFloat(totalAmount),
                items: {
                    create: items.map((item) => ({
                        menuItemId: item.menuItemId,
                        quantity: item.quantity,
                        priceAtTime: parseFloat(item.priceAtTime),
                    })),
                },
            },
            include: { items: true },
        });
        res.status(201).json(menuRequest);
    } catch (error) {
        res.status(500).json({ error: "Failed to create menu request" });
    }
}

/**
 * Fetches all menu requests for admin review.
 */
async function getAdminMenuRequests(req, res) {
    try {
        const requests = await prisma.menuRequest.findMany({
            include: {
                user: { select: { name: true } },
                items: { include: { menuItem: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch menu requests" });
    }
}

/**
 * Updates a menu request's approval status.
 */
async function updateMenuRequestStatus(req, res) {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    try {
        const menuRequest = await prisma.menuRequest.update({
            where: { id },
            data: { status },
        });
        res.json(menuRequest);
    } catch (error) {
        res.status(500).json({ error: "Failed to update menu request status" });
    }
}

/**
 * Deletes a menu request by ID.
 */
async function deleteMenuRequest(req, res) {
    const id = parseInt(req.params.id);
    try {
        await prisma.menuRequest.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: "Failed to delete menu request" });
    }
}


export default {
    getMenu,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    createMenuRequest,
    getAdminMenuRequests,
    updateMenuRequestStatus,
    deleteMenuRequest,
};
