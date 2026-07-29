import { prisma } from "../prisma/client.js";

export class StatRepository {
  /**
   * Upsert the PageStat record for (landingPageId, date).
   * Creates with pv=1, uv=0, formSubmits=0; on conflict increments pv by 1.
   *
   * Req 11.1 — atomic PV increment (MySQL ON DUPLICATE KEY UPDATE via Prisma upsert)
   */
  upsertPV(landingPageId: number, date: string) {
    const dateObj = new Date(date);
    return prisma.pageStat.upsert({
      where: {
        landingPageId_date: {
          landingPageId,
          date: dateObj,
        },
      },
      create: {
        landingPageId,
        date: dateObj,
        pv: 1,
        uv: 0,
        formSubmits: 0,
      },
      update: {
        pv: { increment: 1 },
      },
    });
  }

  /**
   * Increment the UV count for an existing PageStat record.
   * Assumes the record already exists (call upsertPV first).
   *
   * Req 11.2 — increment UV when token is new for the day
   */
  incrementUV(landingPageId: number, date: string) {
    const dateObj = new Date(date);
    return prisma.pageStat.update({
      where: {
        landingPageId_date: {
          landingPageId,
          date: dateObj,
        },
      },
      data: {
        uv: { increment: 1 },
      },
    });
  }

  /**
   * Find all PageStat records for a landing page within a date range (inclusive).
   * Returns records ordered by date ascending.
   *
   * Req 12.1 — return stats in ascending date order; empty array if no data
   */
  findByDateRange(landingPageId: number, startDate: Date, endDate: Date) {
    return prisma.pageStat.findMany({
      where: {
        landingPageId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: "asc" },
    });
  }
}
