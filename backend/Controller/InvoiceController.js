import prisma from "../config/prisma.js";

/**
 * Fetches all invoices with booking, guest name, and room details.
 */
async function getInvoices(req, res) {
    try {
        const invoices = await prisma.invoice.findMany({
            include: { booking: { include: { user: { select: { name: true } }, room: true } } },
            orderBy: { createdAt: "desc" },
        });
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch invoices" });
    }
}

/**
 * Generates a new invoice for a booking.
 */
async function createInvoice(req, res) {
    const { bookingId, totalRoomCharges, totalPOSCharges, grandTotal } = req.body;
    try {
        const invoice = await prisma.invoice.create({
            data: { bookingId, totalRoomCharges, totalPOSCharges, grandTotal },
        });
        res.status(201).json(invoice);
    } catch (error) {
        res.status(500).json({ error: "Failed to generate invoice", message: error.message });
    }
}

/**
 * Marks an invoice and its linked booking as paid with the Chapa reference.
 */
async function payInvoice(req, res) {
    const { id } = req.params;
    const { chapaRef } = req.body;
    try {
        const invoice = await prisma.invoice.update({
            where: { id },
            data: { isPaid: true, chapaRef },
        });

        await prisma.booking.update({
            where: { id: invoice.bookingId },
            data: { paymentStatus: "PAID" },
        });

        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: "Failed to mark invoice as paid" });
    }
}


export default {
    getInvoices,
    createInvoice,
    payInvoice,
};
