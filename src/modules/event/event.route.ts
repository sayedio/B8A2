import { Router } from "express";
import { eventController } from "./event.controller";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequestBody";
import { createEventSchema } from "./event.validation";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateRequest(createEventSchema),
  eventController.createEventHandler,
);

router.get("/", eventController.getAllEvent);
router.get("/:id", eventController.getSingleEvent);

export const eventRoute = router;
