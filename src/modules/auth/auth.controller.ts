import { Request, Response } from "express";
import { sendSuccessResponse } from "../../utils/successResponse";

const signUpHandler = (req: Request, res: Response) => {
  sendSuccessResponse(res, {
    status: 200,
    message: "test",
    success: true,
    data: {},
  });
};

export const authController = {
  signUpHandler,
};
