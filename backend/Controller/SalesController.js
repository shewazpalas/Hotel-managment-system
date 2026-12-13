import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Records a POS sale and its line items (staff only).
 */
const createSale = asyncHandler(async (req, res) => {
    if (req.user.role === "USER") {
        return res.status(403).json({ message: "Forbidden: Staff only" });
    }

    const { items, totalAmount } = req.body;
    const sale = await prisma.sale.create({
        data: {
            totalAmount: parseFloat(totalAmount),
            employeeId: req.user.id,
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
    res.status(201).json(sale);
});

/**
 * Fetches all recorded sales (requires VIEW_SALES permission).
 */
const getSales = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("VIEW_SALES")) {
        return res.status(403).json({ message: "Forbidden: Requires VIEW_SALES permission" });
    }

    const sales = await prisma.sale.findMany({
        include: {
            employee: { select: { name: true } },
            items: { include: { menuItem: true } },
        },
        orderBy: { createdAt: "desc" },
    });
    res.json(sales);
});

export default {
    createSale,
    getSales,
};
