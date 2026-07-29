import type { Response } from "express";
import { PageRepository } from "../repositories/page.repository.js";
import { LeadRepository } from "../repositories/lead.repository.js";
import { AppError } from "../utils/AppError.js";
import { leadsToCSV } from "../utils/csv.js";
import type { Prisma } from "../generated/prisma/client.js";

export interface SubmitFormBody {
  name?: string;
  email?: string;
  phone?: string;
  extra?: unknown;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export class LeadService {
  constructor(
    private readonly pageRepo = new PageRepository(),
    private readonly leadRepo = new LeadRepository()
  ) {}

  /**
   * Submit a visitor form for a published landing page.
   *
   * Req 9.1 — find published page by slug
   * Req 9.4 — 404 if page not found or not published
   * Req 9.5 — at least one of name, email, phone must be present
   * Req 9.6 — email format validation
   * Req 9.7 — phone digits-only validation
   * Req 9.8 — extra must be a plain object if provided
   * Req 9.1, 9.2, 9.3 — create lead and return HTTP 201
   */
  async submitForm(slug: string, body: SubmitFormBody) {
    // Req 9.4 — verify page exists and is published
    const page = await this.pageRepo.findPublishedBySlug(slug);
    if (!page) {
      throw new AppError(404, "页面不存在或未发布");
    }

    const { name, email, phone, extra, utmSource, utmMedium, utmCampaign } = body;

    // Req 9.5 — at least one of name, email, phone must be non-empty
    const hasContact =
      (typeof name === "string" && name.trim().length > 0) ||
      (typeof email === "string" && email.trim().length > 0) ||
      (typeof phone === "string" && phone.trim().length > 0);

    if (!hasContact) {
      throw new AppError(400, "至少需要提供 name、email、phone 之一");
    }

    // Req 9.6 — validate email format
    if (email !== undefined && email !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AppError(400, "邮箱格式不合法");
      }
    }

    // Req 9.7 — validate phone is digits only
    if (phone !== undefined && phone !== "") {
      if (!/^\d+$/.test(phone)) {
        throw new AppError(400, "手机号格式不合法");
      }
    }

    // Req 9.8 — validate extra is a plain object (not array, string, null)
    if (extra !== undefined) {
      if (
        typeof extra !== "object" ||
        extra === null ||
        Array.isArray(extra)
      ) {
        throw new AppError(400, "extra 字段必须为 JSON 对象");
      }
    }

    // Create the lead record
    return this.leadRepo.create(page.id, {
      ...(typeof name === "string" && name !== "" && { name }),
      ...(typeof email === "string" && email !== "" && { email }),
      ...(typeof phone === "string" && phone !== "" && { phone }),
      ...(extra !== undefined && { extra: extra as Prisma.InputJsonValue }),
      ...(typeof utmSource === "string" && utmSource !== "" && { utmSource }),
      ...(typeof utmMedium === "string" && utmMedium !== "" && { utmMedium }),
      ...(typeof utmCampaign === "string" && utmCampaign !== "" && { utmCampaign }),
    });
  }

  /**
   * Paginated list of leads for a landing page.
   * Req 13.1, 13.2, 13.5, 13.6
   */
  async getLeads(
    userId: number,
    pageId: number,
    query: { page?: number; pageSize?: number }
  ) {
    // Req 13.5 — 404 if page not found
    const page = await this.pageRepo.findById(pageId);
    if (!page) throw new AppError(404, "落地页不存在");

    // Req 13.6 — 403 if not owner
    if (page.userId !== userId) throw new AppError(403, "无权访问此落地页线索");

    const currentPage = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    const [total, items] = await Promise.all([
      this.leadRepo.countByPageId(pageId),
      this.leadRepo.findAllByPageId(pageId, currentPage, pageSize),
    ]);

    return { total, page: currentPage, pageSize, items };
  }

  /**
   * Export all leads for a landing page as a CSV response.
   * Req 13.3, 13.4, 13.5, 13.6
   */
  async exportLeads(userId: number, pageId: number, res: Response) {
    // Req 13.5 — 404 if page not found
    const page = await this.pageRepo.findById(pageId);
    if (!page) throw new AppError(404, "落地页不存在");

    // Req 13.6 — 403 if not owner
    if (page.userId !== userId) throw new AppError(403, "无权访问此落地页线索");

    const leads = await this.leadRepo.findAllForExport(pageId);
    const csv = leadsToCSV(leads);
    const timestamp = Date.now();

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="leads-${pageId}-${timestamp}.csv"`
    );
    res.end(csv);
  }
}
