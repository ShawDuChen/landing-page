import type { Request, Response, NextFunction, RequestHandler } from "express";
import { type ZodSchema, ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

type ValidateTarget = "body" | "query" | "params";

/**
 * Returns an Express middleware that validates the specified part of the request
 * against the given Zod schema.
 *
 * - Structural failures (missing required fields, wrong types) → 400 Bad Request
 * - Format/business-rule failures (invalid enum, bad date, URL format) → 422 Unprocessable Entity
 *
 * The heuristic: if ALL failing issues are refinements/superRefine (ZodIssueCode
 * "custom") or format-related codes, use 422; otherwise 400.
 */
export function validate(schema: ZodSchema, target: ValidateTarget = "body"): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (result.success) {
      // Mutate the existing object in-place instead of reassigning.
      // Express 5 makes req.query and req.params read-only getters, so direct
      // assignment (req.query = ...) throws a TypeError at runtime.
      if (target === "body") {
        req.body = result.data;
      } else if (target === "query") {
        // Clear existing keys, then copy coerced/defaulted values in
        for (const key of Object.keys(req.query)) {
          delete (req.query as Record<string, unknown>)[key];
        }
        Object.assign(req.query, result.data);
      } else {
        // params — same approach
        for (const key of Object.keys(req.params)) {
          delete (req.params as Record<string, unknown>)[key];
        }
        Object.assign(req.params, result.data);
      }
      next();
      return;
    }

    const error = result.error as ZodError;
    const message = error.errors.map((e) => e.message).join("; ");

    // Determine status code based on the nature of the errors
    const statusCode = resolveStatusCode(error);

    next(new AppError(statusCode, message));
  };
}

/**
 * 400 → structural problems: missing fields, wrong type, too_small on required
 * 422 → format / business-rule problems: invalid_string (regex/email/url/datetime),
 *        invalid_enum_value, custom (superRefine), too_big length limits on strings
 */
function resolveStatusCode(error: ZodError): 400 | 422 {
  const FORMAT_CODES = new Set([
    "invalid_string",
    "invalid_enum_value",
    "invalid_date",
    "custom",
  ]);

  const hasStructural = error.errors.some((e) => !FORMAT_CODES.has(e.code));

  return hasStructural ? 400 : 422;
}
