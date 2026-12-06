import prisma from "../config/prisma.js";
import redis from "../config/redis.js";

/**
 * Calculates total room cost across stay nights (minimum 1 night).
 */
function calculateBookingAmount(roomPrice, checkInDate, checkOutDate) {
    const nights = Math.max(
        1,
        Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))
    );
    return Number((roomPrice * nights).toFixed(2));
}

/**
 * Creates a room booking, marks the room unavailable, and generates an unpaid invoice.
 */
async function createBooking(req, res) {
    const { roomId, checkInDate, checkOutDate } = req.body;
    const userId = req.user.id;

    try {
        const room = await prisma.room.findUnique({ where: { id: roomId } });
        if (!room || !room.isAvailable) {
            return res.status(400).json({ message: "Room is not available" });
        }

        const totalAmount = calculateBookingAmount(room.price, checkInDate, checkOutDate);

        const [booking] = await prisma.$transaction([
            prisma.booking.create({
                data: {
                    userId,
                    roomId,
                    checkInDate: new Date(checkInDate),
                    checkOutDate: new Date(checkOutDate),
                    totalAmount,
                    paymentStatus: "UNPAID",
                },
            }),
            prisma.room.update({
                where: { id: roomId },
                data: { isAvailable: false },
            }),
        ]);

        await redis.del("cache:rooms");

        try {
            await prisma.invoice.create({
                data: {
                    bookingId: booking.id,
                    totalRoomCharges: totalAmount,
                    totalPOSCharges: 0,
                    grandTotal: totalAmount,
                    isPaid: false,
                },
            });
        } catch (invErr) {
            console.error("Invoice auto-creation note:", invErr.message);
        }

        res.status(201).json({ message: "Room booked successfully", booking });
    } catch (error) {
        console.error("Booking error:", error);
        res.status(500).json({ error: "Failed to book room", message: error.message });
    }
}

/**
 * Marks a confirmed booking and its invoice as paid.
 */
async function payBooking(req, res) {
    const { id } = req.params;
    const { paymentMethod = "CHAPA", chapaRef } = req.body || {};

    try {
        const booking = await prisma.booking.findUnique({
            where: { id },
            include: { room: true },
        });

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        const isStaffAdmin =
            ["SUPER_ADMIN", "MANAGER", "ADMIN"].includes(req.user.role) ||
            req.user.permissions?.includes("MANAGE_BOOKINGS");

        if (booking.userId !== req.user.id && !isStaffAdmin) {
            return res.status(403).json({ message: "You can only pay your own bill" });
        }

        if (booking.status !== "CONFIRMED") {
            return res.status(400).json({ message: "Booking must be approved before payment" });
        }

        if (booking.paymentStatus === "PAID") {
            return res.status(200).json({ message: "Bill already paid", booking });
        }

        const calculatedAmount =
            booking.totalAmount > 0
                ? booking.totalAmount
                : calculateBookingAmount(booking.room.price, booking.checkInDate, booking.checkOutDate);

        const updatedBooking = await prisma.booking.update({
            where: { id },
            data: {
                paymentStatus: "PAID",
                totalAmount: calculatedAmount,
            },
        });

        const txRef = chapaRef || `${paymentMethod}-${Date.now()}`;
        const existingInvoice = await prisma.invoice.findUnique({ where: { bookingId: id } });
        if (existingInvoice) {
            await prisma.invoice.update({
                where: { id: existingInvoice.id },
                data: { isPaid: true, chapaRef: txRef },
            });
        } else {
            await prisma.invoice.create({
                data: {
                    bookingId: id,
                    totalRoomCharges: calculatedAmount,
                    totalPOSCharges: 0,
                    grandTotal: calculatedAmount,
                    isPaid: true,
                    chapaRef: txRef,
                },
            });
        }

        res.json({ message: "Bill paid successfully", booking: updatedBooking, txRef });
    } catch (error) {
        console.error("Payment error:", error);
        res.status(500).json({ error: "Failed to pay bill", message: error.message });
    }
}

/**
 * Fetches bookings belonging to the authenticated user.
 */
async function getMyBookings(req, res) {
    try {
        const bookings = await prisma.booking.findMany({
            where: { userId: req.user.id },
            include: { room: true },
        });
        res.json(bookings);
    } catch (error) {
        console.error("Error in /my-bookings:", error);
        res.status(500).json({ error: "Failed to fetch your bookings" });
    }
}

/**
 * Fetches all bookings for admin/staff review.
 */
async function getAdminBookings(req, res) {
    try {
        const bookings = await prisma.booking.findMany({
            include: { room: true, user: { select: { name: true, email: true } } },
            orderBy: { createdAt: "desc" },
        });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch bookings" });
    }
}

/**
 * Updates a booking's status and releases the room if cancelled or rejected.
 */
async function updateBookingStatus(req, res) {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const booking = await prisma.booking.update({
            where: { id },
            data: { status },
        });

        if (status === "CANCELLED" || status === "REJECTED") {
            await prisma.room.update({
                where: { id: booking.roomId },
                data: { isAvailable: true },
            });
            await redis.del("cache:rooms");
        }

        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: "Failed to update booking status" });
    }
}

/**
 * Deletes a booking by ID.
 */
async function deleteBooking(req, res) {
    const { id } = req.params;
    try {
        await prisma.booking.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: "Failed to delete booking" });
    }
}


export default {
    createBooking,
    payBooking,
    getMyBookings,
    getAdminBookings,
    updateBookingStatus,
    deleteBooking,
};
