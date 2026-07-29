import jwt from "jsonwebtoken";
import { AppError } from "./AppError.js";

const JWT_SECRET =
  process.env.JWT_SECRET ?? "dev-access-secret-change-in-production";
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ?? "dev-refresh-secret-change-in-production";
const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES ?? "1d";
const REFRESH_TOKEN_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES ?? "7d";

export interface AccessTokenPayload {
  userId: number;
  roles: string[];
}

export function signAccessToken(payload: {
  userId: number;
  roles: string[];
}): string {
  return jwt.sign(
    { userId: payload.userId, roles: payload.roles },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES } as jwt.SignOptions
  );
}

export function signRefreshToken(userId: number): string {
  return jwt.sign({ userId }, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;

    if (typeof decoded.userId !== "number") {
      throw new AppError(401, "Invalid token");
    }

    return {
      userId: decoded.userId,
      roles: Array.isArray(decoded.roles) ? (decoded.roles as string[]) : [],
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "Token has expired");
    }
    // JsonWebTokenError (bad signature, malformed, etc.)
    throw new AppError(401, "Invalid token");
  }
}
