import { Router } from "express";
import { eventController } from "./event.controller";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequestBody";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateRequest(createEventSchema),
  eventController.createEventHandler,
);

router.get("/", eventController.getAllEvent);
router.get("/:id", eventController.getSingleEvent);
router.patch(
  "/:id",
  auth("organizer"),
  validateRequest(updateEventSchema),
  eventController.updateEvent,
);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRoute = router;
