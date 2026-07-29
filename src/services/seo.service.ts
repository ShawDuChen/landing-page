import { PageRepository } from "../repositories/page.repository.js";
import { SeoRepository } from "../repositories/seo.repository.js";
import { AppError } from "../utils/AppError.js";

export interface UpsertSeoData {
  title?: string;
  description?: string;
  ogImage?: string;
}

export class SeoService {
  constructor(
    private readonly pageRepo = new PageRepository(),
    private readonly seoRepo = new SeoRepository()
  ) {}

  /**
   * Get the SeoMeta for a landing page.
   * Req 10.1 — returns null if no SeoMeta record exists yet.
   * Req 10.5 — 403 if owner check fails.
   * Req 10.6 — 404 if page not found.
   */
  async getSeo(userId: number, pageId: number) {
    const page = await this.pageRepo.findById(pageId);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }

    if (page.userId !== userId) {
      throw new AppError(403, "无权操作此落地页");
    }

    return this.seoRepo.findByPageId(pageId);
  }

  /**
   * Create or update the SeoMeta for a landing page.
   * Req 10.2 — upsert with valid fields.
   * Req 10.3 — at least one field required.
   * Req 10.5 — 403 if owner check fails.
   * Req 10.6 — 404 if page not found.
   */
  async upsertSeo(userId: number, pageId: number, data: UpsertSeoData) {
    const page = await this.pageRepo.findById(pageId);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }

    if (page.userId !== userId) {
      throw new AppError(403, "无权操作此落地页");
    }

    // Req 10.3 — at least one updatable field must be present
    const { title, description, ogImage } = data;
    if (title === undefined && description === undefined && ogImage === undefined) {
      throw new AppError(400, "至少需要提供一个可更新字段：title、description 或 ogImage");
    }

    const updateData: { title?: string; description?: string; ogImage?: string } = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (ogImage !== undefined) updateData.ogImage = ogImage;

    return this.seoRepo.upsert(pageId, updateData);
  }
}
