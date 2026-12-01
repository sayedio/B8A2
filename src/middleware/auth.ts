import { NextFunction, Request, Response } from "express";
import { sendErrorResponse } from "../utils/errorResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config/env";
import { pool } from "../config/db";
import { Role } from "../types";

export const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let token = req.headers.authorization;
      if (!token) {
        return sendErrorResponse(res, {
          status: 401,
          message: "Token missing",
          success: false,
        });
      }
      token = token?.startsWith("Bearer") ? token.split(" ")[1] : token;
      // console.log(token);

      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;

      const result = await pool.query(
        `
      SELECT * FROM users
      WHERE id=$1
      `,
        [decoded.id],
      );
      if (result.rowCount === 0) {
        return sendErrorResponse(res, {
          status: 404,
          message: "user not found",
          success: false,
        });
      }
      if (!roles.includes(result.rows[0].role)) {
        return sendErrorResponse(res, {
          status: 403,
          message: "Forbidden access",
          success: false,
        });
      }
      const { password, ...rest } = result.rows[0];
      req.user = rest;
      next();
    } catch (error: any) {
      if (error instanceof jwt.TokenExpiredError) {
        return sendErrorResponse(res, {
          status: 401,
          message: "Token has expired",
          success: false,
        });
      }

      if (error instanceof jwt.JsonWebTokenError) {
        return sendErrorResponse(res, {
          status: 401,
          message: "Invalid token",
          success: false,
        });
      }
      throw new Error(error);
    }
  };
};
