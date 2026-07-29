import { z } from "zod";

const SECTION_TYPES = [
  "hero",
  "text",
  "image",
  "video",
  "form",
  "cta",
  "testimonial",
  "pricing",
  "faq",
  "countdown",
  "features",
  "banner",
  "gallery",
  "contact",
  "custom",
] as const;

const sectionTypeEnum = z.enum(SECTION_TYPES, {
  errorMap: () => ({
    message: `type must be one of: ${SECTION_TYPES.join(", ")}`,
  }),
});

/** Non-empty plain JSON object (not an array, not null, not a primitive) */
const nonEmptyObject = z
  .record(z.unknown())
  .refine((v) => Object.keys(v).length > 0, { message: "config must be a non-empty object" });

/** POST /pages/:pageId/sections */
export const createSectionSchema = z.object({
  type: sectionTypeEnum,
  config: nonEmptyObject,
  isVisible: z.boolean().optional(),
});

/** PATCH /pages/:pageId/sections/:id — at least one field required */
export const updateSectionSchema = z
  .object({
    type: sectionTypeEnum.optional(),
    config: z.record(z.unknown()).optional(),
    isVisible: z.boolean().optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    { message: "at least one field must be provided" }
  );

/** PUT /pages/:pageId/sections/reorder */
export const reorderSectionsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int("id must be an integer").positive("id must be positive"),
        sortOrder: z
          .number()
          .int("sortOrder must be an integer")
          .min(0, "sortOrder must be a non-negative integer"),
      })
    )
    .min(1, "items must contain at least one entry"),
});

export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type ReorderSectionsInput = z.infer<typeof reorderSectionsSchema>;
