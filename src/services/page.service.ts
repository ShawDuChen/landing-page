import { prisma } from "../prisma/client.js";
import { PageRepository } from "../repositories/page.repository.js";
import { TemplateRepository } from "../repositories/template.repository.js";
import { AppError } from "../utils/AppError.js";
import type { PageStatus } from "../generated/prisma/client.js";
import type {
  CreatePageInput,
  UpdatePageInput,
  ListPagesQuery,
} from "../validators/page.validator.js";

export class PageService {
  constructor(
    private readonly pageRepo = new PageRepository(),
    private readonly templateRepo = new TemplateRepository()
  ) {}

  // ── Helper ────────────────────────────────────────────────────────────────

  private ownerCheck(pageUserId: number, requestUserId: number) {
    if (pageUserId !== requestUserId) {
      throw new AppError(403, "无权操作此落地页");
    }
  }

  // ── List ──────────────────────────────────────────────────────────────────

  /**
   * GET /pages
   * Req 5.1, 5.2 — list pages owned by the user, with optional status filter.
   */
  async listPages(userId: number, query: ListPagesQuery) {
    return this.pageRepo.findAllByUserId(userId, query.status as PageStatus | undefined);
  }

  // ── Create ────────────────────────────────────────────────────────────────

  /**
   * POST /pages
   * Req 5.3–5.7 — create a new DRAFT page; optionally copy sections from template.
   */
  async createPage(userId: number, dto: CreatePageInput) {
    // Req 5.6 — slug uniqueness check
    const existing = await this.pageRepo.findBySlug(dto.slug);
    if (existing) {
      throw new AppError(409, "slug 已被使用");
    }

    // Req 5.4, 5.5 — template handling
    if (dto.templateId !== undefined) {
      const template = await this.templateRepo.findActiveById(dto.templateId);
      if (!template) {
        throw new AppError(404, "模板不存在");
      }

      // Create the page first
      const page = await this.pageRepo.create(userId, {
        title: dto.title,
        slug: dto.slug,
        ...(dto.description !== undefined && { description: dto.description }),
      });

      // Copy sections from template config
      // Template config is expected to be an array of section objects
      const configs = Array.isArray(template.config)
        ? (template.config as Array<{ type?: string; config?: unknown; isVisible?: boolean }>)
        : [];

      if (configs.length > 0) {
        await prisma.section.createMany({
          data: configs.map((item, index) => ({
            landingPageId: page.id,
            type: typeof item.type === "string" ? item.type : "text",
            config: (item.config ?? {}) as object,
            isVisible: typeof item.isVisible === "boolean" ? item.isVisible : true,
            sortOrder: index,
          })),
        });
      }

      // Reload with sections
      const fullPage = await this.pageRepo.findById(page.id);
      return fullPage!;
    }

    // No template — plain create
    return this.pageRepo.create(userId, {
      title: dto.title,
      slug: dto.slug,
      ...(dto.description !== undefined && { description: dto.description }),
    });
  }

  // ── Get ───────────────────────────────────────────────────────────────────

  /**
   * GET /pages/:id
   * Req 5.8, 5.9, 5.12
   */
  async getPage(userId: number, id: number) {
    const page = await this.pageRepo.findById(id);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    this.ownerCheck(page.userId, userId);
    return page;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  /**
   * PUT /pages/:id
   * Req 5.10, 5.9
   */
  async updatePage(userId: number, id: number, dto: UpdatePageInput) {
    const page = await this.pageRepo.findById(id);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    this.ownerCheck(page.userId, userId);

    return this.pageRepo.update(id, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  /**
   * DELETE /pages/:id
   * Req 5.11, 5.9 — cascade delete is handled by DB constraints.
   */
  async deletePage(userId: number, id: number) {
    const page = await this.pageRepo.findById(id);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    this.ownerCheck(page.userId, userId);

    await this.pageRepo.delete(id);
  }

  // ── Publish ───────────────────────────────────────────────────────────────

  /**
   * POST /pages/:id/publish
   * State machine: DRAFT → PUBLISHED (sets publishedAt)
   *                PUBLISHED → idempotent 200 (keep existing publishedAt)
   *                ARCHIVED → AppError(422)
   * Req 6.1–6.3, 6.6
   */
  async publishPage(userId: number, id: number) {
    const page = await this.pageRepo.findById(id);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    this.ownerCheck(page.userId, userId);

    if (page.status === "ARCHIVED") {
      throw new AppError(422, "已归档的落地页无法直接发布");
    }

    // Idempotent — already published
    if (page.status === "PUBLISHED") {
      return page;
    }

    // DRAFT → PUBLISHED
    return this.pageRepo.update(id, {
      status: "PUBLISHED",
      publishedAt: new Date(),
    });
  }

  // ── Public ────────────────────────────────────────────────────────────────

  /**
   * GET /p/:slug — public visitor page
   * Req 8.1–8.3 — return published page with visible sections and seoMeta;
   *               throws 404 if not found or not PUBLISHED.
   */
  async getPublicPage(slug: string) {
    const page = await this.pageRepo.findPublishedBySlug(slug);
    if (!page) {
      throw new AppError(404, "页面不存在或未发布");
    }
    return page;
  }

  // ── Unpublish ─────────────────────────────────────────────────────────────

  /**
   * POST /pages/:id/unpublish
   * State machine: PUBLISHED → DRAFT (clears publishedAt)
   *                DRAFT → idempotent 200
   * Req 6.4–6.6
   */
  async unpublishPage(userId: number, id: number) {
    const page = await this.pageRepo.findById(id);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }
    this.ownerCheck(page.userId, userId);

    // Idempotent — already draft (or archived, no-op)
    if (page.status === "DRAFT") {
      return page;
    }

    // PUBLISHED → DRAFT
    return this.pageRepo.update(id, {
      status: "DRAFT",
      publishedAt: null,
    });
  }
}
