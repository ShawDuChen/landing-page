import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  createPageSchema,
  updatePageSchema,
  listPagesSchema,
} from "../validators/page.validator.js";
import {
  listPages,
  createPage,
  getPage,
  updatePage,
  deletePage,
  publishPage,
  unpublishPage,
} from "../controllers/page.controller.js";

const router = Router();

// All page routes require authentication
router.get("/", authenticate, validate(listPagesSchema, "query"), listPages);
router.post("/", authenticate, validate(createPageSchema), createPage);
router.get("/:id", authenticate, getPage);
router.put("/:id", authenticate, validate(updatePageSchema), updatePage);
router.delete("/:id", authenticate, deletePage);
router.post("/:id/publish", authenticate, publishPage);
router.post("/:id/unpublish", authenticate, unpublishPage);

export default router;
