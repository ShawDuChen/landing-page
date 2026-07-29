import { prisma } from "../prisma/client.js";

export class AuthRepository {
  findByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  findByEmail(email: string) {
    return prisma.user.findFirst({
      where: { email },
    });
  }

  findByPhone(phone: string) {
    return prisma.user.findFirst({
      where: { phone },
    });
  }

  create(data: {
    username: string;
    password: string;
    phone?: string;
    email?: string;
  }) {
    return prisma.user.create({
      data,
      select: {
        id: true,
        username: true,
        phone: true,
        email: true,
        createdAt: true,
      },
    });
  }
}
