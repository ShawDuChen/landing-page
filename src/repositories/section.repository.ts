import { prisma } from "../prisma/client.js";
import type { Prisma } from "../generated/prisma/client.js";

export class SectionRepository {
  /**
   * Returns all sections for a page, sorted by sortOrder ascending.
   */
  findAllByPageId(pageId: number) {
    return prisma.section.findMany({
      where: { landingPageId: pageId },
      orderBy: { sortOrder: "asc" },
    });
  }

  /**
   * Returns a single section by id, or null if not found.
   */
  findById(id: number) {
    return prisma.section.findUnique({
      where: { id },
    });
  }

  /**
   * Creates a new section under the given page.
   */
  create(
    pageId: number,
    data: {
      type: string;
      config: Record<string, unknown>;
      isVisible?: boolean;
      sortOrder: number;
    }
  ) {
    return prisma.section.create({
      data: {
        landingPageId: pageId,
        type: data.type,
        config: data.config as Prisma.InputJsonValue,
        isVisible: data.isVisible ?? true,
        sortOrder: data.sortOrder,
      },
    });
  }

  /**
   * Partially updates a section.
   */
  update(
    id: number,
    data: Partial<{
      type: string;
      config: Record<string, unknown>;
      isVisible: boolean;
    }>
  ) {
    return prisma.section.update({
      where: { id },
      data: {
        ...(data.type !== undefined && { type: data.type }),
        ...(data.config !== undefined && { config: data.config as Prisma.InputJsonValue }),
        ...(data.isVisible !== undefined && { isVisible: data.isVisible }),
      },
    });
  }

  /**
   * Deletes a section by id.
   */
  delete(id: number) {
    return prisma.section.delete({
      where: { id },
    });
  }

  /**
   * Returns the maximum sortOrder for a page, or null if there are no sections.
   */
  async getMaxSortOrder(pageId: number): Promise<number | null> {
    const result = await prisma.section.aggregate({
      where: { landingPageId: pageId },
      _max: { sortOrder: true },
    });
    return result._max.sortOrder;
  }

  /**
   * Bulk-updates sortOrder for multiple sections within a transaction.
   * Pass a Prisma.TransactionClient to run inside an existing transaction,
   * or omit to use the global client.
   */
  bulkUpdateOrder(
    items: Array<{ id: number; sortOrder: number }>,
    tx?: Prisma.TransactionClient
  ) {
    const client = tx ?? prisma;
    return Promise.all(
      items.map((item) =>
        client.section.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );
  }
}
