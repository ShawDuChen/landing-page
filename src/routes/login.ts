import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import {
  refreshSchema,
  logoutSchema,
} from "../validators/auth.validator.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", validate(refreshSchema), refresh);
router.post("/logout", validate(logoutSchema), logout);

export default router;
