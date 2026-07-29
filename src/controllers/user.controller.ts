import type { Request, Response, NextFunction } from "express";
import { UserService } from "../services/user.service.js";
import { success, fail } from "../utils/response.js";

const service = new UserService();

// ── Legacy handlers ──────────────────────────────────────────────────────────

export async function getUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const users = await service.getUsers();
    success(res, users);
  } catch (err) {
    next(err);
  }
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const exist = await service.getUserByUsername(req.body.username);
    if (!exist) {
      const user = await service.createUser(req.body);
      success(res, user, 201);
    } else {
      fail(res, 500, "用户已存在");
    }
  } catch (err) {
    next(err);
  }
}

// ── /users/me handlers ───────────────────────────────────────────────────────

/**
 * GET /users/me
 * Returns the authenticated user's profile (no password field).
 */
export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const user = await service.getMe(userId);
    success(res, user);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /users/me
 * Partially updates the authenticated user's profile.
 * Body has already been validated (and coerced) by the validate middleware.
 */
export async function updateMe(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user!.userId;
    const updated = await service.updateMe(userId, req.body);
    success(res, updated);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /users/me/password
 * Changes the authenticated user's password after verifying the old one.
 * Body has already been validated by the validate middleware.
 */
export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.user!.userId;
    await service.changePassword(userId, req.body);
    success(res, null);
  } catch (err) {
    next(err);
  }
}
