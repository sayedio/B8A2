import { Request, Response } from "express";
import { sendSuccessResponse } from "../../utils/successResponse";
import { authService } from "./auth.service";
import { sendErrorResponse } from "../../utils/errorResponse";
import { AppError } from "../../utils/ErrorClass";

const signUpHandler = async (req: Request, res: Response) => {
  try {
    const result = await authService.saveUserIntoDB(req.body);

    sendSuccessResponse(res, {
      status: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return sendErrorResponse(res, {
        status: 409,
        success: false,
        message: "Email already exists",
      });
    }
    console.error("Error while signup:", error);
    sendErrorResponse(res, {
      status: 500,
      success: false,
      message: "Internal Server error",
    });
  }
};

const loginHandler = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    sendSuccessResponse(res, {
      status: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof AppError ? error.message : "Internal server error";
    console.error("Error while login:", error);
    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};

export const authController = {
  signUpHandler,
  loginHandler,
};
