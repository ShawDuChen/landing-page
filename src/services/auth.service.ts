import bcrypt from "bcrypt";
import { AuthRepository } from "../repositories/auth.repository.js";
import { RefreshTokenRepository } from "../repositories/refreshToken.repository.js";
import { signAccessToken, signRefreshToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

const SALT_ROUNDS = 10;

// Refresh token TTL must match the value used in signRefreshToken (default 7d)
const REFRESH_TOKEN_EXPIRES_MS =
  parseDurationMs(process.env.REFRESH_TOKEN_EXPIRES ?? "7d");

/** Parse simple duration strings like "7d", "24h", "15m" → milliseconds */
function parseDurationMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days
  const value = parseInt(match[1]!, 10);
  const unit = match[2]!;
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] ?? 24 * 60 * 60 * 1000);
}

export interface RegisterDto {
  username: string;
  password: string;
  phone?: string;
  email?: string;
}

export interface LoginDto {
  username: string;
  password: string;
}

export class AuthService {
  constructor(
    private readonly repository = new AuthRepository(),
    private readonly refreshTokenRepo = new RefreshTokenRepository()
  ) {}

  async register(dto: RegisterDto) {
    const { username, password, phone, email } = dto;

    const existingUser = await this.repository.findByUsername(username);
    if (existingUser) {
      throw new AppError(409, "用户名已存在");
    }

    if (phone) {
      const existingPhone = await this.repository.findByPhone(phone);
      if (existingPhone) {
        throw new AppError(409, "手机号已被注册");
      }
    }

    if (email) {
      const existingEmail = await this.repository.findByEmail(email);
      if (existingEmail) {
        throw new AppError(409, "邮箱已被注册");
      }
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await this.repository.create({
      username,
      password: hashedPassword,
      ...(phone !== undefined && { phone }),
      ...(email !== undefined && { email }),
    });

    return user;
  }

  async login(dto: LoginDto) {
    const { username, password } = dto;

    const user = await this.repository.findByUsername(username);
    if (!user) {
      throw new AppError(401, "用户名或密码错误");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError(401, "用户名或密码错误");
    }

    const roles = user.userRoles.map((ur) => ur.role.code);

    const accessToken = signAccessToken({ userId: user.id, roles });
    const refreshToken = signRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_MS);
    await this.refreshTokenRepo.create(user.id, refreshToken, expiresAt);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        email: user.email,
        roles,
      },
    };
  }

  /**
   * Validate the given refresh token and issue a new access token.
   * Throws AppError(401) if the token is invalid, revoked, or expired.
   */
  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    const record = await this.refreshTokenRepo.findValid(refreshToken);
    if (!record) {
      throw new AppError(401, "Refresh token 无效或已过期");
    }

    // Decode userId from the JWT itself (already validated by findValid's DB check)
    // We use the DB record's userId to sign the new token — no need to re-verify JWT.
    const accessToken = signAccessToken({ userId: record.userId, roles: [] });

    return { accessToken };
  }

  /**
   * Revoke the given refresh token (idempotent — succeeds even if not found).
   */
  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepo.revoke(refreshToken);
  }
}
