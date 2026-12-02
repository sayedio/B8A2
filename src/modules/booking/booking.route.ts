import { Router } from "express";
import { bookingsController } from "./booking.controller";
import { validateRequest } from "../../middleware/validateRequestBody";
import { bookingSchema } from "./booking.validation";
import { auth } from "../../middleware/auth";

const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  validateRequest(bookingSchema),
  bookingsController.createBooking,
);
router.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingsController.cancelBooking,
);
router.get("/", auth("attendee", "organizer"), bookingsController.getBookings);

export const bookingRoute = router;
