import { z } from "zod";

export const upsertSeoSchema = z
  .object({
    title: z.string().max(100, "title 不能超过 100 个字符").optional(),
    description: z
      .string()
      .max(320, "description 不能超过 320 个字符")
      .optional(),
    ogImage: z
      .string()
      .max(2048, "ogImage 不能超过 2048 个字符")
      .url("ogImage 必须为合法的 HTTP/HTTPS URL")
      .refine(
        (url) => url.startsWith("http://") || url.startsWith("https://"),
        { message: "ogImage 必须为合法的 HTTP/HTTPS URL" }
      )
      .optional(),
  });
