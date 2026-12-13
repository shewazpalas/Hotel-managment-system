import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Fetches all invoices with booking, guest name, and room details.
 */
const getInvoices = asyncHandler(async (req, res) => {
    const invoices = await prisma.invoice.findMany({
        include: { booking: { include: { user: { select: { name: true } }, room: true } } },
        orderBy: { createdAt: "desc" },
    });
    res.json(invoices);
});

/**
 * Generates a new invoice for a booking.
 */
const createInvoice = asyncHandler(async (req, res) => {
    const { bookingId, totalRoomCharges, totalPOSCharges, grandTotal } = req.body;
    const invoice = await prisma.invoice.create({
        data: { bookingId, totalRoomCharges, totalPOSCharges, grandTotal },
    });
    res.status(201).json(invoice);
});

/**
 * Marks an invoice and its linked booking as paid with the Chapa reference.
 */
const payInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { chapaRef } = req.body;
    const invoice = await prisma.invoice.update({
        where: { id },
        data: { isPaid: true, chapaRef },
    });

    await prisma.booking.update({
        where: { id: invoice.bookingId },
        data: { paymentStatus: "PAID" },
    });

    res.json(invoice);
});

export default {
    getInvoices,
    createInvoice,
    payInvoice,
};
