import { z } from "zod";

/**
 * POST /pages/:pageId/leads — submit a lead capture.
 * At least one of name / email / phone must be non-empty.
 */
export const submitLeadSchema = z
  .object({
    name: z.string().max(100, "name must be at most 100 characters").optional(),
    email: z
      .string()
      .max(254, "email must be at most 254 characters")
      .email("email must be a valid email address")
      .optional(),
    phone: z
      .string()
      .max(20, "phone must be at most 20 characters")
      .regex(/^\d+$/, "phone must contain digits only")
      .optional(),
    utmSource: z.string().optional(),
    utmMedium: z.string().optional(),
    utmCampaign: z.string().optional(),
    extra: z
      .record(z.unknown())
      .refine(
        (v) => typeof v === "object" && v !== null && !Array.isArray(v),
        { message: "extra must be a plain object" }
      )
      .optional(),
  })
  .refine(
    (data) =>
      (data.name !== undefined && data.name.trim().length > 0) ||
      (data.email !== undefined && data.email.trim().length > 0) ||
      (data.phone !== undefined && data.phone.trim().length > 0),
    { message: "at least one of name, email, or phone must be provided" }
  );

/** GET /pages/:pageId/leads — paginated list query params */
export const listLeadsSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((v) => (v !== undefined ? parseInt(v, 10) : 1))
    .pipe(z.number().int().min(1, "page must be at least 1")),
  pageSize: z
    .string()
    .optional()
    .transform((v) => (v !== undefined ? parseInt(v, 10) : 20))
    .pipe(z.number().int().min(1, "pageSize must be at least 1").max(100, "pageSize must be at most 100")),
});

export type SubmitLeadInput = z.infer<typeof submitLeadSchema>;
export type ListLeadsQuery = z.infer<typeof listLeadsSchema>;
