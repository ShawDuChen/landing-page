import type { Request, Response, NextFunction } from "express";
import { StatService } from "../services/stat.service.js";
import { success } from "../utils/response.js";

const statService = new StatService();

/**
 * GET /pages/:pageId/stats
 *
 * Returns PageStat records for the authenticated owner of the page,
 * within the requested (or default) date range.
 *
 * Req 12.1–12.5
 */
export async function getStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const { startDate, endDate } = req.query as {
      startDate?: string;
      endDate?: string;
    };

    const result = await statService.getStats(userId, pageId, startDate, endDate);
    success(res, result);
  } catch (err) {
    next(err);
  }
}
