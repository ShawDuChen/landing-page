import { prisma } from "../prisma/client.js";
import { SectionRepository } from "../repositories/section.repository.js";
import { PageRepository } from "../repositories/page.repository.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateSectionInput,
  UpdateSectionInput,
  ReorderSectionsInput,
} from "../validators/section.validator.js";

export class SectionService {
  constructor(
    private readonly sectionRepo = new SectionRepository(),
    private readonly pageRepo = new PageRepository()
  ) {}

  // ── Helper ────────────────────────────────────────────────────────────────

  /**
   * Verify the page exists and belongs to the requesting user.
   * Throws AppError(404) if page not found, AppError(403) if not the owner.
   */
  private async ownerCheck(userId: number, pageId: number) {
    const page = await this.pageRepo.findById(pageId);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    if (page.userId !== userId) {
      throw new AppError(403, "无权操作此落地页");
    }
    return page;
  }

  // ── List ──────────────────────────────────────────────────────────────────

  /**
   * GET /pages/:pageId/sections
   * Req 7.1, 7.7
   */
  async listSections(userId: number, pageId: number) {
    await this.ownerCheck(userId, pageId);
    return this.sectionRepo.findAllByPageId(pageId);
  }

  // ── Create ────────────────────────────────────────────────────────────────

  /**
   * POST /pages/:pageId/sections
   * Req 7.2, 7.7 — auto-calculates sortOrder as max+1 (0 if none).
   */
  async createSection(userId: number, pageId: number, dto: CreateSectionInput) {
    await this.ownerCheck(userId, pageId);

    const maxOrder = await this.sectionRepo.getMaxSortOrder(pageId);
    const sortOrder = maxOrder === null ? 0 : maxOrder + 1;

    return this.sectionRepo.create(pageId, {
      type: dto.type,
      config: dto.config as Record<string, unknown>,
      isVisible: dto.isVisible ?? true,
      sortOrder,
    });
  }

  // ── Update ────────────────────────────────────────────────────────────────

  /**
   * PUT /pages/:pageId/sections/:sectionId
   * Req 7.3, 7.7, 7.8, 7.9
   */
  async updateSection(
    userId: number,
    pageId: number,
    sectionId: number,
    dto: UpdateSectionInput
  ) {
    await this.ownerCheck(userId, pageId);

    // Req 7.9 — at least one updatable field must be present
    if (
      dto.config === undefined &&
      dto.isVisible === undefined &&
      dto.type === undefined
    ) {
      throw new AppError(400, "至少需要提供一个可更新字段");
    }

    // Req 7.8 — verify section exists under this page
    const section = await this.sectionRepo.findById(sectionId);
    if (!section || section.landingPageId !== pageId) {
      throw new AppError(404, "区块不存在");
    }

    return this.sectionRepo.update(sectionId, {
      ...(dto.type !== undefined && { type: dto.type }),
      ...(dto.config !== undefined && { config: dto.config as Record<string, unknown> }),
      ...(dto.isVisible !== undefined && { isVisible: dto.isVisible }),
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  /**
   * DELETE /pages/:pageId/sections/:sectionId
   * Req 7.4, 7.7, 7.8
   */
  async deleteSection(userId: number, pageId: number, sectionId: number) {
    await this.ownerCheck(userId, pageId);

    // Req 7.8 — verify section exists under this page
    const section = await this.sectionRepo.findById(sectionId);
    if (!section || section.landingPageId !== pageId) {
      throw new AppError(404, "区块不存在");
    }

    await this.sectionRepo.delete(sectionId);
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  /**
   * PUT /pages/:pageId/sections/reorder
   * Req 7.5, 7.6, 7.7 — validates complete coverage, then bulk-updates in a transaction.
   */
  async reorderSections(
    userId: number,
    pageId: number,
    dto: ReorderSectionsInput
  ) {
    await this.ownerCheck(userId, pageId);

    // Fetch current sections for this page
    const existingSections = await this.sectionRepo.findAllByPageId(pageId);
    const existingIds = new Set(existingSections.map((s) => s.id));
    const submittedIds = new Set(dto.items.map((i) => i.id));

    // Req 7.6 — submitted ids must match exactly all section ids for this page
    const hasExtra = [...submittedIds].some((id) => !existingIds.has(id));
    const hasMissing = [...existingIds].some((id) => !submittedIds.has(id));
    if (hasExtra || hasMissing) {
      throw new AppError(400, "提交的区块 id 与落地页区块不匹配");
    }

    // Req 7.5 — atomic bulk update via transaction
    await prisma.$transaction(async (tx) => {
      await this.sectionRepo.bulkUpdateOrder(dto.items, tx);
    });

    // Return sections sorted by new sortOrder
    return this.sectionRepo.findAllByPageId(pageId);
  }
}
