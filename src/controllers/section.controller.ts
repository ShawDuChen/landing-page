import type { Request, Response, NextFunction } from "express";
import { SectionService } from "../services/section.service.js";
import { success } from "../utils/response.js";

const service = new SectionService();

/**
 * GET /pages/:pageId/sections
 */
export async function listSections(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const sections = await service.listSections(userId, pageId);
    success(res, sections);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /pages/:pageId/sections
 * Body has already been validated by validate(createSectionSchema).
 */
export async function createSection(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const section = await service.createSection(userId, pageId, req.body);
    success(res, section, 201);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /pages/:pageId/sections/:sectionId
 * Body has already been validated by validate(updateSectionSchema).
 */
export async function updateSection(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const sectionId = Number(req.params.sectionId);
    const section = await service.updateSection(userId, pageId, sectionId, req.body);
    success(res, section);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /pages/:pageId/sections/:sectionId
 */
export async function deleteSection(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const sectionId = Number(req.params.sectionId);
    await service.deleteSection(userId, pageId, sectionId);
    success(res, null);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /pages/:pageId/sections/reorder
 * Body has already been validated by validate(reorderSectionsSchema).
 */
export async function reorderSections(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const pageId = Number(req.params.pageId);
    const sections = await service.reorderSections(userId, pageId, req.body);
    success(res, sections);
  } catch (err) {
    next(err);
  }
}
