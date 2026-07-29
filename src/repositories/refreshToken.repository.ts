import { prisma } from "../prisma/client.js";

export class RefreshTokenRepository {
  /**
   * Persist a new refresh token record for the given user.
   */
  create(userId: number, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: { userId, token, expiresAt },
    });
  }

  /**
   * Return the record if it exists, has not been revoked, and has not expired.
   * Returns null otherwise.
   */
  findValid(token: string) {
    return prisma.refreshToken.findFirst({
      where: {
        token,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  /**
   * Mark the token as revoked by setting revokedAt to the current timestamp.
   * If the token does not exist the operation is a no-op (idempotent).
   */
  async revoke(token: string): Promise<void> {
    // updateMany silently succeeds with count=0 when the token is not found,
    // which gives us the desired idempotent behaviour.
    await prisma.refreshToken.updateMany({
      where: { token },
      data: { revokedAt: new Date() },
    });
  }
}
