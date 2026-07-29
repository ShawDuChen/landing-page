import { prisma } from "../prisma/client.js";

/** Fields returned for the current user — excludes the password hash. */
const USER_PUBLIC_SELECT = {
  id: true,
  username: true,
  phone: true,
  email: true,
  address: true,
  birthday: true,
  gender: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class UserRepository {
  findAll() {
    return prisma.user.findMany();
  }

  /** Find a user by id, excluding the password field. Returns null if not found. */
  findById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      select: USER_PUBLIC_SELECT,
    });
  }

  /**
   * Find a user by id WITH the password hash (used for authentication checks
   * such as verifying the old password before a change).
   */
  findByIdWithPassword(id: number) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  /**
   * Partial-update user profile fields.
   * Returns the updated user without the password field.
   */
  update(
    id: number,
    data: Partial<{
      email: string | null;
      phone: string | null;
      address: string | null;
      birthday: Date | null;
      gender: "MALE" | "FEMALE" | "OTHER" | null;
    }>
  ) {
    return prisma.user.update({
      where: { id },
      data,
      select: USER_PUBLIC_SELECT,
    });
  }

  /** Replace the stored password hash for the given user. */
  updatePassword(id: number, hashedPassword: string) {
    return prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
      select: { id: true },
    });
  }

  /** Check whether another user (not the given id) already owns this email. */
  findByEmailExcludingId(email: string, excludeId: number) {
    return prisma.user.findFirst({
      where: { email, NOT: { id: excludeId } },
      select: { id: true },
    });
  }

  /** Check whether another user (not the given id) already owns this phone. */
  findByPhoneExcludingId(phone: string, excludeId: number) {
    return prisma.user.findFirst({
      where: { phone, NOT: { id: excludeId } },
      select: { id: true },
    });
  }

  create(data: { username: string; password: string }) {
    return prisma.user.create({ data });
  }

  /** FindB by username */
  findByUsername(username: string) {
    return prisma.user.findFirst({
      where: { username }
    })
  }
}
