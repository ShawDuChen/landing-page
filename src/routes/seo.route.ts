import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { upsertSeoSchema } from "../validators/seo.validator.js";
import { getSeo, upsertSeo } from "../controllers/seo.controller.js";

const router = Router({ mergeParams: true });

router.get("/", authenticate, getSeo);
router.put("/", authenticate, validate(upsertSeoSchema), upsertSeo);

export default router;
