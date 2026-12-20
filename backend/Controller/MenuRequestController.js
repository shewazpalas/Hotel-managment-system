import prisma from "../config/prisma.js";
import redis from "../config/redis.js";
import asyncHandler from "../Middleware/asyncHandler.js";

const MENU_CACHE_KEY = "cache:menu";
const CACHE_TTL_SECONDS = 60;

/**
 * Fetches all available menu items.
 */
const getMenu = asyncHandler(async (req, res) => {
    const cached = await redis.getCache(MENU_CACHE_KEY);
    if (cached) {
        return res.json(cached);
    }

    const menu = await prisma.menuItem.findMany({
        where: { isAvailable: true },
    });
    await redis.setCache(MENU_CACHE_KEY, menu, CACHE_TTL_SECONDS);
    res.json(menu);
});

/**
 * Creates a new menu item (requires MANAGE_MENU permission).
 */
const createMenuItem = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { name, description, price, category, imageUrl, isAvailable } = req.body;
    const item = await prisma.menuItem.create({
        data: { name, description, price: parseFloat(price), category, imageUrl, isAvailable },
    });
    await redis.delCache(MENU_CACHE_KEY);
    res.status(201).json(item);
});

/**
 * Updates an existing menu item (requires MANAGE_MENU permission).
 */
const updateMenuItem = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const id = parseInt(req.params.id);
    const { name, description, price, category, imageUrl, isAvailable } = req.body;
    const item = await prisma.menuItem.update({
        where: { id },
        data: { name, description, price: parseFloat(price), category, imageUrl, isAvailable },
    });
    await redis.delCache(MENU_CACHE_KEY);
    res.json(item);
});

/**
 * Soft-deletes a menu item by marking it unavailable (requires MANAGE_MENU permission).
 */
const deleteMenuItem = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_MENU")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_MENU permission" });
    }

    await prisma.menuItem.update({
        where: { id: parseInt(req.params.id) },
        data: { isAvailable: false },
    });
    await redis.delCache(MENU_CACHE_KEY);
    res.json({ message: "Menu item removed" });
});

/**
 * Creates a customer menu request along with its requested line items.
 */
const createMenuRequest = asyncHandler(async (req, res) => {
    const { items, totalAmount } = req.body;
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
});

/**
 * Fetches all menu requests for admin review.
 */
const getAdminMenuRequests = asyncHandler(async (req, res) => {
    const requests = await prisma.menuRequest.findMany({
        include: {
            user: { select: { name: true } },
            items: { include: { menuItem: true } },
        },
        orderBy: { createdAt: "desc" },
    });
    res.json(requests);
});

/**
 * Updates a menu request's approval status.
 */
const updateMenuRequestStatus = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const menuRequest = await prisma.menuRequest.update({
        where: { id },
        data: { status },
    });
    res.json(menuRequest);
});

/**
 * Deletes a menu request by ID.
 */
const deleteMenuRequest = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    await prisma.menuRequest.delete({ where: { id } });
    res.status(204).send();
});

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
