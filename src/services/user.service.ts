import bcrypt from "bcrypt";
import { UserRepository } from "../repositories/user.repository.js";
import { AppError } from "../utils/AppError.js";
import type { UpdateMeInput, ChangePasswordInput } from "../validators/user.validator.js";

const SALT_ROUNDS = 10;

export class UserService {
  constructor(private readonly repository = new UserRepository()) {}

  // ── Legacy helpers (kept for backward compatibility) ────────────────────

  getUsers() {
    return this.repository.findAll();
  }

  getUser(id: number) {
    return this.repository.findById(id);
  }

  getUserByUsername(username: string) {
    return this.repository.findByUsername(username);
  }

  async createUser(user: { username: string; password: string }) {
    return this.repository.create(user);
  }

  // ── /users/me handlers ───────────────────────────────────────────────────

  /**
   * GET /users/me
   * Returns the current user's profile without the password field.
   */
  async getMe(userId: number) {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new AppError(404, "用户不存在");
    }
    return user;
  }

  /**
   * PUT /users/me
   * Partial update of profile fields. Throws:
   * - 409 if the new email/phone conflicts with another user
   * - 422 for format errors (handled upstream by validate middleware)
   */
  async updateMe(userId: number, dto: UpdateMeInput) {
    // Uniqueness conflict checks
    if (dto.email !== undefined) {
      const conflict = await this.repository.findByEmailExcludingId(dto.email, userId);
      if (conflict) {
        throw new AppError(409, "邮箱已被其他用户使用");
      }
    }

    if (dto.phone !== undefined) {
      const conflict = await this.repository.findByPhoneExcludingId(dto.phone, userId);
      if (conflict) {
        throw new AppError(409, "手机号已被其他用户使用");
      }
    }

    // Convert birthday string → Date when present
    const data: Parameters<UserRepository["update"]>[1] = {
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.phone !== undefined && { phone: dto.phone }),
      ...(dto.address !== undefined && { address: dto.address }),
      ...(dto.birthday !== undefined && { birthday: new Date(dto.birthday) }),
      ...(dto.gender !== undefined && { gender: dto.gender }),
    };

    const updated = await this.repository.update(userId, data);
    return updated;
  }

  /**
   * PUT /users/me/password
   * Validates old password with bcrypt, enforces new password length (8–128),
   * then stores the bcrypt hash of the new password.
   * Throws:
   * - 400 if oldPassword doesn't match
   * - 400 if newPassword is out of range (handled upstream by validate middleware too)
   */
  async changePassword(userId: number, dto: ChangePasswordInput) {
    const user = await this.repository.findByIdWithPassword(userId);
    if (!user) {
      throw new AppError(404, "用户不存在");
    }

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) {
      throw new AppError(400, "旧密码不正确");
    }

    // Guard: validate new password length again in service layer (defence-in-depth)
    if (dto.newPassword.length < 8) {
      throw new AppError(400, "新密码至少需要 8 个字符");
    }
    if (dto.newPassword.length > 128) {
      throw new AppError(400, "新密码不能超过 128 个字符");
    }

    const hashed = await bcrypt.hash(dto.newPassword, SALT_ROUNDS);
    await this.repository.updatePassword(userId, hashed);
  }
}
