import { Response } from "express";
import { IErrorResponse } from "../types/index";

export const sendErrorResponse = <T>(
  res: Response,
  data: IErrorResponse<T>,
) => {
  res.status(data.status).json({
    success: data.success,
    message: data.message,
    ...(data.errors && { errors: data.errors }),
  });
};
