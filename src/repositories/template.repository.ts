import { prisma } from "../prisma/client.js";

export class TemplateRepository {
  /** List active templates. Optionally filter by category. Does NOT include config. */
  findAllActive(category?: string) {
    return prisma.template.findMany({
      where: {
        isActive: true,
        ...(category !== undefined && { category }),
      },
      select: {
        id: true,
        name: true,
        category: true,
        thumbnail: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  /** Find an active template by id, including config. Returns null if not found or inactive. */
  findActiveById(id: number) {
    return prisma.template.findFirst({
      where: { id, isActive: true },
    });
  }
}
