import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { updateMeSchema, changePasswordSchema } from "../validators/user.validator.js";
import {
  getUsers,
  createUser,
  getMe,
  updateMe,
  changePassword,
} from "../controllers/user.controller.js";

const router = Router();

// ── /users/me (authenticated) ────────────────────────────────────────────────
router.get("/me", authenticate, getMe);
router.put("/me", authenticate, validate(updateMeSchema), updateMe);
router.put("/me/password", authenticate, validate(changePasswordSchema), changePassword);

// ── Legacy routes ────────────────────────────────────────────────────────────
router.get("/", getUsers);
router.post("/", createUser);

export default router;
