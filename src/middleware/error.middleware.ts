import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/ErrorClass";
import { sendErrorResponse } from "../utils/errorResponse";

// Global Error Handling Middleware
export const globalError = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err.stack); // Log the error
  if (err instanceof AppError) {
    return sendErrorResponse(res, {
      status: err.statusCode,
      message: err.message,
      success: false,
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};
