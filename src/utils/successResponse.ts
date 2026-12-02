import { Response } from "express";
import { ISuccessResponse } from "../types/index";

export const sendSuccessResponse = <T>(
  res: Response,
  data: ISuccessResponse<T>,
) => {
  res.status(data.status).json({
    success: data.success,
    message: data.message,
    ...(data.data ? { data: data.data } : { date: null }),
  });
};
