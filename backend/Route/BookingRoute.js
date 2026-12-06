import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import roleMiddleware from "../Middleware/roleMiddleware.js";
import BookingController from "../Controller/BookingController.js";

const router = express.Router();
const requireManageBookings = roleMiddleware.requirePermission("MANAGE_BOOKINGS");

router.post("/bookings", authenticateToken, BookingController.createBooking);
router.post("/bookings/:id/pay", authenticateToken, BookingController.payBooking);
router.get("/my-bookings", authenticateToken, BookingController.getMyBookings);

router.get("/admin/bookings", authenticateToken, requireManageBookings, BookingController.getAdminBookings);
router.patch(
    "/admin/bookings/:id/status",
    authenticateToken,
    requireManageBookings,
    BookingController.updateBookingStatus
);
router.delete("/admin/bookings/:id", authenticateToken, requireManageBookings, BookingController.deleteBooking);

export default router;
