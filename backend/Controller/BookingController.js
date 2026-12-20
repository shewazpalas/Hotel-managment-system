import prisma from "../config/prisma.js";
import redis from "../config/redis.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Calculates total room cost across stay nights (minimum 1 night).
 */
const calculateBookingAmount = (roomPrice, checkInDate, checkOutDate) => {
    const nights = Math.max(
        1,
        Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))
    );
    return Number((roomPrice * nights).toFixed(2));
};

/**
 * Creates a room booking, marks the room unavailable, and generates an unpaid invoice.
 */
const createBooking = asyncHandler(async (req, res) => {
    const { roomId, checkInDate, checkOutDate } = req.body;
    const userId = req.user.id;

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

    await redis.delCache("cache:rooms");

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
});

/**
 * Marks a confirmed booking and its invoice as paid.
 */
const payBooking = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { paymentMethod = "CHAPA", chapaRef } = req.body || {};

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
});

/**
 * Fetches bookings belonging to the authenticated user.
 */
const getMyBookings = asyncHandler(async (req, res) => {
    const bookings = await prisma.booking.findMany({
        where: { userId: req.user.id },
        include: { room: true },
    });
    res.json(bookings);
});

/**
 * Fetches all bookings for admin/staff review.
 */
const getAdminBookings = asyncHandler(async (req, res) => {
    const bookings = await prisma.booking.findMany({
        include: { room: true, user: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
    });
    res.json(bookings);
});

/**
 * Updates a booking's status and releases the room if cancelled or rejected.
 */
const updateBookingStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const booking = await prisma.booking.update({
        where: { id },
        data: { status },
    });

    if (status === "CANCELLED" || status === "REJECTED") {
        await prisma.room.update({
            where: { id: booking.roomId },
            data: { isAvailable: true },
        });
        await redis.delCache("cache:rooms");
    }

    res.json(booking);
});

/**
 * Deletes a booking by ID.
 */
const deleteBooking = asyncHandler(async (req, res) => {
    const { id } = req.params;
    await prisma.booking.delete({ where: { id } });
    res.status(204).send();
});

export default {
    createBooking,
    payBooking,
    getMyBookings,
    getAdminBookings,
    updateBookingStatus,
    deleteBooking,
};
