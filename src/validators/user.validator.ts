import { z } from "zod";

const YYYY_MM_DD = /^\d{4}-\d{2}-\d{2}$/;

/**
 * PATCH /users/me — at least one optional field must be present.
 * All fields are validated for format compliance (→ 422 on format errors).
 */
export const updateMeSchema = z
  .object({
    email: z
      .string()
      .email("email must be a valid RFC 5321 address")
      .max(254, "email must be at most 254 characters")
      .optional(),
    phone: z
      .string()
      .regex(/^\d{7,15}$/, "phone must be 7–15 digits")
      .optional(),
    address: z.string().max(255, "address must be at most 255 characters").optional(),
    birthday: z
      .string()
      .regex(YYYY_MM_DD, "birthday must be in YYYY-MM-DD format")
      .refine((v) => {
        const d = new Date(v);
        return !isNaN(d.getTime());
      }, "birthday must be a valid date")
      .optional(),
    gender: z
      .enum(["MALE", "FEMALE", "OTHER"], {
        errorMap: () => ({ message: "gender must be MALE, FEMALE, or OTHER" }),
      })
      .optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    { message: "at least one field must be provided" }
  );

/** POST /users/me/change-password */
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "oldPassword is required"),
  newPassword: z
    .string()
    .min(8, "newPassword must be at least 8 characters")
    .max(128, "newPassword must be at most 128 characters"),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
