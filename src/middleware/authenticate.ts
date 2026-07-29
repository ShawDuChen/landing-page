import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    throw new AppError(401, "No authentication token provided");
  }

  // Validate Bearer format: must be exactly "Bearer <token>"
  if (!authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Invalid authentication format");
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new AppError(401, "Invalid authentication format");
  }

  // verifyAccessToken throws AppError with appropriate messages for
  // expired tokens, invalid signature, and missing userId
  const payload = verifyAccessToken(token);

  req.user = { userId: payload.userId, roles: payload.roles };

  next();
}
