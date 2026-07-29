import { prisma } from "../prisma/client.js";

export class SeoRepository {
  findByPageId(landingPageId: number) {
    return prisma.seoMeta.findUnique({ where: { landingPageId } });
  }

  upsert(
    landingPageId: number,
    data: { title?: string; description?: string; ogImage?: string }
  ) {
    return prisma.seoMeta.upsert({
      where: { landingPageId },
      create: { landingPageId, ...data },
      update: { ...data },
    });
  }
}
