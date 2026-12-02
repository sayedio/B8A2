import { Request, Response } from "express";
import { sendErrorResponse } from "../utils/errorResponse";

export const notFound = (req: Request, res: Response) => {
  return sendErrorResponse(res, {
    status: 404,
    success: false,
    message: "Route not found",
  });
};
