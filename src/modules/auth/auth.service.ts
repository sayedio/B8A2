import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import { LoginPayload, SignUpPayload } from "./auth.validation";
import jwt from "jsonwebtoken";
import { config } from "../../config/env";
import { AppError } from "../../utils/ErrorClass";
const saveUserIntoDB = async (payload: SignUpPayload) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING *

    `,
    [name, email, hashedPassword, role ?? null],
  );
  const { password: p, ...rest } = result.rows[0];
  return rest;
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const result = await pool.query(
    `
    SELECT * FROM users
    WHERE email=$1
    `,
    [email],
  );
  if (result.rowCount === 0) {
    throw new AppError(401, "invalid email or password");
  }
  const isPassOK = await bcrypt.compare(password, result.rows[0].password);
  if (!isPassOK) {
    throw new AppError(401, "invalid email or password");
  }

  const jwtPayload = {
    id: result.rows[0].id,
    role: result.rows[0].role,
  };
  const accessToken = jwt.sign(jwtPayload, config.JWT_SECRET, {
    expiresIn: "7d",
  });
  const { password: p, created_at, updated_at, ...user } = result.rows[0];
  return {
    token: accessToken,
    user,
  };
};

export const authService = {
  saveUserIntoDB,
  loginUserIntoDB,
};
