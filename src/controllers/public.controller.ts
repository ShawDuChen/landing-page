import type { Request, Response, NextFunction } from "express";
import { PageService } from "../services/page.service.js";
import { LeadService } from "../services/lead.service.js";
import { StatService } from "../services/stat.service.js";
import { success } from "../utils/response.js";
import { AppError } from "../utils/AppError.js";

const pageService = new PageService();
const leadService = new LeadService();
const statService = new StatService();

/**
 * GET /p/:slug
 * Returns the published landing page with visible sections and seoMeta.
 * Req 8.1–8.4 — no auth, 404 if not published
 */
export async function getPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = req.params["slug"];
    if (!slug || typeof slug !== "string") throw new AppError(400, "缺少 slug 参数");
    const page = await pageService.getPublicPage(slug);
    success(res, page);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /p/:slug/submit
 * Validates and creates a Lead record; returns HTTP 201.
 * Req 9.1–9.9 — no auth, rate limited 60s/10 per IP
 */
export async function submitForm(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = req.params["slug"];
    if (!slug || typeof slug !== "string") throw new AppError(400, "缺少 slug 参数");
    const lead = await leadService.submitForm(slug, req.body);
    success(res, lead, 201);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /p/:slug/pv
 * Reports a page view; deduplicates UV via X-UV-Token header.
 * Returns HTTP 200 with data: null.
 * Req 11.1–11.4 — no auth, rate limited 60s/30 per IP
 */
export async function reportPV(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = req.params["slug"];
    if (!slug || typeof slug !== "string") throw new AppError(400, "缺少 slug 参数");
    const uvToken = req.headers["x-uv-token"] as string | undefined;
    await statService.reportPV(slug, uvToken);
    success(res, null);
  } catch (err) {
    next(err);
  }
}
