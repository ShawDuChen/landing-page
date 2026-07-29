import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      code: err.statusCode,
      message: err.message,
      data: null,
    });
    return;
  }

  // Log unknown errors for debugging but don't expose to client
  console.error("Internal server error:", err);

  res.status(500).json({
    code: 500,
    message: "Internal Server Error",
    data: null,
  });
}
