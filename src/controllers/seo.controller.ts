import type { Request, Response, NextFunction } from "express";
import { SeoService } from "../services/seo.service.js";
import { success } from "../utils/response.js";

const seoService = new SeoService();

export async function getSeo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pageId = Number(req.params.pageId);
    const userId = req.user!.userId;

    const result = await seoService.getSeo(userId, pageId);
    success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function upsertSeo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pageId = Number(req.params.pageId);
    const userId = req.user!.userId;

    const result = await seoService.upsertSeo(userId, pageId, req.body);
    success(res, result);
  } catch (err) {
    next(err);
  }
}
