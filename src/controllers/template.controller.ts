import type { Request, Response, NextFunction } from "express";
import { TemplateService } from "../services/template.service.js";
import { success } from "../utils/response.js";

const service = new TemplateService();

export async function listTemplates(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const category = req.query.category as string | undefined;
    const result = await service.listTemplates(category);
    success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getTemplate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const result = await service.getTemplate(id);
    success(res, result);
  } catch (err) {
    next(err);
  }
}
