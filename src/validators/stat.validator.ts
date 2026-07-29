import { z } from "zod";

/**
 * Query-param schema for GET /pages/:pageId/stats
 *
 * Both fields are optional strings matching YYYY-MM-DD format.
 * Cross-field validation (startDate ≤ endDate, range ≤ 365 days) is
 * performed in the service layer so descriptive error messages can be
 * returned per Req 12.3.
 */
export const statsQuerySchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "startDate 格式必须为 YYYY-MM-DD")
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "endDate 格式必须为 YYYY-MM-DD")
    .optional(),
});
