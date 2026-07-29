import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** POST /pages — create a new page */
export const createPageSchema = z.object({
  title: z
    .string()
    .min(1, "title must be at least 1 character")
    .max(100, "title must be at most 100 characters"),
  slug: z
    .string()
    .min(1, "slug must be at least 1 character")
    .max(100, "slug must be at most 100 characters")
    .regex(SLUG_REGEX, "slug must match ^[a-z0-9]+(?:-[a-z0-9]+)*$"),
  description: z
    .string()
    .max(500, "description must be at most 500 characters")
    .optional(),
  templateId: z.number().int().positive("templateId must be a positive integer").optional(),
});

/** PATCH /pages/:id — at least one updatable field must be present */
export const updatePageSchema = z
  .object({
    title: z
      .string()
      .min(1, "title must be at least 1 character")
      .max(100, "title must be at most 100 characters")
      .optional(),
    description: z
      .string()
      .max(500, "description must be at most 500 characters")
      .optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    { message: "at least one field must be provided" }
  );

/** GET /pages — optional status filter */
export const listPagesSchema = z.object({
  status: z
    .enum(["DRAFT", "PUBLISHED", "ARCHIVED"], {
      errorMap: () => ({ message: "status must be DRAFT, PUBLISHED, or ARCHIVED" }),
    })
    .optional(),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type ListPagesQuery = z.infer<typeof listPagesSchema>;
