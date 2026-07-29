import type { Request, Response, NextFunction } from "express";
import { LeadService } from "../services/lead.service.js";
import { success } from "../utils/response.js";

const service = new LeadService();

/**
 * GET /pages/:pageId/leads
 * Returns a paginated list of leads for the specified landing page.
 * Query params (page, pageSize) are already validated and coerced upstream
 * by validate(listLeadsSchema, 'query').
 * Req 13.1, 13.2, 13.5, 13.6
 */
export async function getLeads(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params["pageId"]);
    // Zod coerces page/pageSize from strings to integers via the validator.
    // Cast explicitly here since req.query typing is still ParsedQs.
    const page = Number(req.query["page"]) || 1;
    const pageSize = Number(req.query["pageSize"]) || 20;
    const result = await service.getLeads(userId, pageId, { page, pageSize });
    success(res, result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /pages/:pageId/leads/export
 * Streams a CSV file containing all leads for the specified landing page.
 * The service sets Content-Type and Content-Disposition headers directly.
 * Req 13.3, 13.4, 13.5, 13.6
 */
export async function exportLeads(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params["pageId"]);
    await service.exportLeads(userId, pageId, res);
  } catch (err) {
    next(err);
  }
}
