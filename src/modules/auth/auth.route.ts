import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequestBody";
import { createUserSchema } from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest(createUserSchema),
  authController.signUpHandler,
);

export const authRoute = router;
