import rateLimit from "express-rate-limit";
import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

/**
 * Creates an IP-based rate limiter middleware.
 *
 * @param windowMs - Time window in milliseconds
 * @param max      - Maximum number of requests per window per IP
 */
export function rateLimiter(windowMs: number, max: number): RequestHandler {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,   // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false,     // Disable the `X-RateLimit-*` headers
    handler: (_req, _res, next) => {
      next(new AppError(429, "请求过于频繁，请稍后再试"));
    },
  });
}
