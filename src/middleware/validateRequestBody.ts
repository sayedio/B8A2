import { Request, Response, NextFunction } from "express";
import { success, ZodType } from "zod";
import { sendErrorResponse } from "../utils/errorResponse";

export const validateRequest = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // const { name, email, password, role } = req.body;
    const result = schema.safeParse(req.body);

    if (result.success === false) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: errors,
      });
    }

    next();
  };
};
