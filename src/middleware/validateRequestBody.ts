import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { sendErrorResponse } from "../utils/errorResponse";

export const validateRequest = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, role } = req.body;
    const result = schema.safeParse({
      name,
      email,
      password,
      ...(role && { role }),
    });

    if (result.success === false) {
      return sendErrorResponse(res, {
        status: 400,
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    next();
  };
};
