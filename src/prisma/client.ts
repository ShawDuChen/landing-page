import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

declare global {
  var prisma: PrismaClient | undefined;
}

function createPrismaClient() {
  const host = process.env.DATABASE_HOST;
  const port = process.env.DATABASE_PORT;
  const user = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD;
  const database = process.env.DATABASE_NAME;

  if (!host || !port || !user || !password || !database) {
    throw new Error(
      `Missing database environment variables. Got: host=${host}, port=${port}, user=${user}, database=${database}`
    );
  }

  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host,
      port: Number(port),
      user,
      password,
      database,
    }),
    log: ["query", "info", "warn", "error"],
  });
}

export const prisma = global.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
