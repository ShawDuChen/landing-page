import { prisma } from "../prisma/client.js";
import type { PageStatus } from "../generated/prisma/client.js";

/** Fields included in every LandingPage list item */
const PAGE_LIST_SELECT = {
  id: true,
  userId: true,
  title: true,
  slug: true,
  description: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

/** Full page detail: same fields + sections (sorted) + seoMeta */
const PAGE_DETAIL_INCLUDE = {
  sections: {
    orderBy: { sortOrder: "asc" as const },
  },
  seoMeta: true,
} as const;

export class PageRepository {
  /**
   * List all pages belonging to a user.
   * Optional status filter — omit to return all statuses.
   */
  findAllByUserId(userId: number, status?: PageStatus) {
    return prisma.landingPage.findMany({
      where: {
        userId,
        ...(status !== undefined && { status }),
      },
      select: PAGE_LIST_SELECT,
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Find a single page by id, including all sections (sorted by sortOrder asc)
   * and seoMeta. Returns null if not found.
   */
  findById(id: number) {
    return prisma.landingPage.findUnique({
      where: { id },
      include: PAGE_DETAIL_INCLUDE,
    });
  }

  /**
   * Find a page by slug (for duplicate/conflict checks).
   * Returns null if not found.
   */
  findBySlug(slug: string) {
    return prisma.landingPage.findUnique({
      where: { slug },
      select: { id: true, userId: true, slug: true },
    });
  }

  /**
   * Find a PUBLISHED page by slug, including only visible sections and seoMeta.
   * Used by the public visitor interface.
   */
  findPublishedBySlug(slug: string) {
    return prisma.landingPage.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        sections: {
          where: { isVisible: true },
          orderBy: { sortOrder: "asc" },
        },
        seoMeta: true,
      },
    });
  }

  /** Create a new LandingPage with DRAFT status. */
  create(
    userId: number,
    data: {
      title: string;
      slug: string;
      description?: string;
    }
  ) {
    return prisma.landingPage.create({
      data: {
        userId,
        title: data.title,
        slug: data.slug,
        ...(data.description !== undefined && { description: data.description }),
        status: "DRAFT",
      },
      include: PAGE_DETAIL_INCLUDE,
    });
  }

  /** Partial update of a LandingPage. Returns updated record with sections & seoMeta. */
  update(
    id: number,
    data: Partial<{
      title: string;
      description: string | null;
      status: PageStatus;
      publishedAt: Date | null;
    }>
  ) {
    return prisma.landingPage.update({
      where: { id },
      data,
      include: PAGE_DETAIL_INCLUDE,
    });
  }

  /**
   * Delete a LandingPage by id.
   * Cascade delete of sections, seoMeta, leads, and stats is handled by DB constraints.
   */
  delete(id: number) {
    return prisma.landingPage.delete({
      where: { id },
    });
  }
}
