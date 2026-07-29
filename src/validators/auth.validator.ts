import { z } from "zod";

/** POST /auth/refresh — body must contain a non-empty refreshToken */
export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required"),
});

/** POST /auth/logout — body must contain a non-empty refreshToken */
export const logoutSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required"),
});

export type RefreshInput = z.infer<typeof refreshSchema>;
export type LogoutInput = z.infer<typeof logoutSchema>;
