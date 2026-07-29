import { prisma } from "../prisma/client.js";
import type { Prisma } from "../generated/prisma/client.js";

export interface CreateLeadData {
  name?: string;
  email?: string;
  phone?: string;
  extra?: Prisma.InputJsonValue;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export class LeadRepository {
  /**
   * Create a new Lead record for the given landing page.
   */
  create(landingPageId: number, data: CreateLeadData) {
    return prisma.lead.create({
      data: {
        landingPageId,
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.extra !== undefined && { extra: data.extra }),
        ...(data.utmSource !== undefined && { utmSource: data.utmSource }),
        ...(data.utmMedium !== undefined && { utmMedium: data.utmMedium }),
        ...(data.utmCampaign !== undefined && { utmCampaign: data.utmCampaign }),
      },
    });
  }

  /**
   * Paginated list of leads for a landing page, ordered by createdAt asc.
   * Req 13.1
   */
  findAllByPageId(pageId: number, page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    return prisma.lead.findMany({
      where: { landingPageId: pageId },
      orderBy: { createdAt: "asc" },
      skip,
      take: pageSize,
    });
  }

  /**
   * Total count of leads for a landing page.
   * Req 13.1
   */
  countByPageId(pageId: number) {
    return prisma.lead.count({
      where: { landingPageId: pageId },
    });
  }

  /**
   * All leads for a landing page ordered by createdAt asc (no pagination).
   * Used for CSV export. Req 13.3, 13.4
   */
  findAllForExport(pageId: number) {
    return prisma.lead.findMany({
      where: { landingPageId: pageId },
      orderBy: { createdAt: "asc" },
    });
  }
}
