import type { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service.js";
import { success } from "../utils/response.js";
import { AppError } from "../utils/AppError.js";
import type { RefreshInput, LogoutInput } from "../validators/auth.validator.js";

const service = new AuthService();

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { username, password, phone, email } = req.body;

    if (!username || !password) {
      throw new AppError(400, "用户名和密码不能为空");
    }

    const user = await service.register({ username, password, phone, email });
    success(res, user, 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      throw new AppError(400, "用户名和密码不能为空");
    }

    const result = await service.login({ username, password });
    success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function refresh(
  req: Request<object, object, RefreshInput>,
  res: Response,
  next: NextFunction
) {
  try {
    const { refreshToken } = req.body;
    const result = await service.refresh(refreshToken);
    success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: Request<object, object, LogoutInput>,
  res: Response,
  next: NextFunction
) {
  try {
    const { refreshToken } = req.body;
    await service.logout(refreshToken);
    success(res, null);
  } catch (err) {
    next(err);
  }
}
