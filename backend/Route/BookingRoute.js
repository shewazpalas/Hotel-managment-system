import express from "express";
import authenticateToken from "../Middleware/authMiddleware.js";
import BookingController from "../Controller/BookingController.js";

const router = express.Router();

router.post("/bookings", authenticateToken, BookingController.createBooking);
router.post("/bookings/:id/pay", authenticateToken, BookingController.payBooking);
router.get("/my-bookings", authenticateToken, BookingController.getMyBookings);

router.get("/admin/bookings", authenticateToken, BookingController.getAdminBookings);
router.patch("/admin/bookings/:id/status", authenticateToken, BookingController.updateBookingStatus);
router.delete("/admin/bookings/:id", authenticateToken, BookingController.deleteBooking);

export default router;
