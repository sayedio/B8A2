import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequestBody";
import { createUserSchema, loginUserSchema } from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest(createUserSchema),
  authController.signUpHandler,
);
router.post(
  "/login",
  validateRequest(loginUserSchema),
  authController.loginHandler,
);

export const authRoute = router;
