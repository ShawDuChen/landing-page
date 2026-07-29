import { PageRepository } from "../repositories/page.repository.js";
import { StatRepository } from "../repositories/stat.repository.js";
import { AppError } from "../utils/AppError.js";

/**
 * In-memory UV deduplication map.
 * key   = `${landingPageId}:${YYYY-MM-DD}`
 * value = Set of X-UV-Token strings seen today
 *
 * Note: resets on service restart — acceptable for MVP per design decision.
 */
const uvMemory = new Map<string, Set<string>>();

export class StatService {
  constructor(
    private readonly pageRepo = new PageRepository(),
    private readonly statRepo = new StatRepository()
  ) {}

  /**
   * Report a page view for a published landing page.
   *
   * Req 11.1 — upsert PV for (landingPageId, UTC date)
   * Req 11.2 — UV dedup via in-memory token set
   * Req 11.3 — 404 if page not found or not published
   * Req 11.4 — no auth required (handled at route level)
   */
  async reportPV(slug: string, uvToken?: string): Promise<null> {
    // Req 11.3 — find published page by slug
    const page = await this.pageRepo.findPublishedBySlug(slug);
    if (!page) {
      throw new AppError(404, "页面不存在");
    }

    // Get current UTC date as YYYY-MM-DD
    const now = new Date();
    const date = now.toISOString().slice(0, 10); // "YYYY-MM-DD"

    // Req 11.1 — atomic PV increment (upsert)
    await this.statRepo.upsertPV(page.id, date);

    // Req 11.2 — UV dedup: only count if token is non-empty, ≤128 chars, and not seen today
    if (typeof uvToken === "string" && uvToken.length > 0 && uvToken.length <= 128) {
      const memKey = `${page.id}:${date}`;
      let tokenSet = uvMemory.get(memKey);
      if (!tokenSet) {
        tokenSet = new Set<string>();
        uvMemory.set(memKey, tokenSet);
      }

      if (!tokenSet.has(uvToken)) {
        tokenSet.add(uvToken);
        await this.statRepo.incrementUV(page.id, date);
      }
    }

    return null;
  }

  /**
   * Get paginated stats for a landing page within a date range.
   *
   * Req 12.1 — return stats in ascending date order for the given range
   * Req 12.2 — default to last 30 days (today minus 29 days → today UTC) when params missing
   * Req 12.3 — 400 on invalid date format, startDate > endDate, or range > 365 days
   * Req 12.4 — 403 if owner check fails
   * Req 12.5 — 404 if page not found
   */
  async getStats(
    userId: number,
    pageId: number,
    startDateStr?: string,
    endDateStr?: string
  ) {
    // Req 12.2 — default both to last 30 days if either or both are missing
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const defaultStart = new Date(today);
    defaultStart.setUTCDate(defaultStart.getUTCDate() - 29);
    const defaultStartStr = defaultStart.toISOString().slice(0, 10);

    const resolvedStartStr = startDateStr ?? defaultStartStr;
    const resolvedEndStr = endDateStr ?? todayStr;

    // Req 12.3 — validate date format YYYY-MM-DD and parseable
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(resolvedStartStr) || isNaN(new Date(resolvedStartStr).getTime())) {
      throw new AppError(400, "startDate 格式必须为 YYYY-MM-DD");
    }
    if (!dateRegex.test(resolvedEndStr) || isNaN(new Date(resolvedEndStr).getTime())) {
      throw new AppError(400, "endDate 格式必须为 YYYY-MM-DD");
    }

    const startDateObj = new Date(resolvedStartStr);
    const endDateObj = new Date(resolvedEndStr);

    // Req 12.3 — startDate must not be after endDate
    if (startDateObj > endDateObj) {
      throw new AppError(400, "startDate 不能晚于 endDate");
    }

    // Req 12.3 — date range must not exceed 365 days
    const diffMs = endDateObj.getTime() - startDateObj.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > 365) {
      throw new AppError(400, "日期范围不能超过 365 天");
    }

    // Req 12.5 — 404 if page not found
    const page = await this.pageRepo.findById(pageId);
    if (!page) {
      throw new AppError(404, "落地页不存在");
    }

    // Req 12.4 — 403 if owner check fails
    if (page.userId !== userId) {
      throw new AppError(403, "无权查看此落地页统计");
    }

    // Req 12.1 — fetch stats in ascending date order
    return this.statRepo.findByDateRange(pageId, startDateObj, endDateObj);
  }
}
