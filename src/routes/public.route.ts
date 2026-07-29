import { Router } from "express";
import { rateLimiter } from "../middleware/rateLimiter.js";
import {
  getPage,
  submitForm,
  reportPV,
} from "../controllers/public.controller.js";

const router = Router();

/**
 * GET /p/:slug
 * No auth, no rate limit — public page access.
 * Req 8.4
 */
router.get("/:slug", getPage);

/**
 * POST /p/:slug/submit
 * No auth; rate limited to 10 requests per 60 seconds per IP.
 * Req 9.9, 9.10
 */
router.post("/:slug/submit", rateLimiter(60_000, 10), submitForm);

/**
 * POST /p/:slug/pv
 * No auth; rate limited to 30 requests per 60 seconds per IP.
 * Req 11.4, 11.5
 */
router.post("/:slug/pv", rateLimiter(60_000, 30), reportPV);

export default router;
