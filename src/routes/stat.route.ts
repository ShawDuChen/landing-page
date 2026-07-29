import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { statsQuerySchema } from "../validators/stat.validator.js";
import { getStats } from "../controllers/stat.controller.js";

/**
 * mergeParams: true is required so :pageId from the parent router
 * (app.use("/pages/:pageId/stats", statRouter)) is accessible in handlers.
 */
const router = Router({ mergeParams: true });

router.get("/", authenticate, validate(statsQuerySchema, "query"), getStats);

export default router;
