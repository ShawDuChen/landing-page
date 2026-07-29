import type { Response } from "express";

export function success(res: Response, data: unknown, statusCode = 200): void {
  res.status(statusCode).json({
    code: statusCode,
    message: "success",
    data,
  });
}

export function fail(res: Response, code: number, message: string): void {
  res.status(code).json({
    code,
    message,
    data: null,
  });
}
