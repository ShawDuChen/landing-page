import type { Request, Response, NextFunction } from "express";
import { PageService } from "../services/page.service.js";
import { success } from "../utils/response.js";

const service = new PageService();

/**
 * GET /pages
 * Query params are validated (and coerced) upstream by validate(listPagesSchema, 'query').
 */
export async function listPages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pages = await service.listPages(userId, req.query as { status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" });
    success(res, pages);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /pages
 * Body has already been validated by validate(createPageSchema).
 */
export async function createPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const page = await service.createPage(userId, req.body);
    success(res, page, 201);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /pages/:id
 */
export async function getPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Number(req.params.id);
    const page = await service.getPage(userId, id);
    success(res, page);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /pages/:id
 * Body has already been validated by validate(updatePageSchema).
 */
export async function updatePage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Number(req.params.id);
    const page = await service.updatePage(userId, id, req.body);
    success(res, page);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /pages/:id
 */
export async function deletePage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Number(req.params.id);
    await service.deletePage(userId, id);
    success(res, null);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /pages/:id/publish
 */
export async function publishPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Number(req.params.id);
    const page = await service.publishPage(userId, id);
    success(res, page);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /pages/:id/unpublish
 */
export async function unpublishPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Number(req.params.id);
    const page = await service.unpublishPage(userId, id);
    success(res, page);
  } catch (err) {
    next(err);
  }
}
