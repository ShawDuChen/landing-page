import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  createSectionSchema,
  updateSectionSchema,
  reorderSectionsSchema,
} from "../validators/section.validator.js";
import {
  listSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
} from "../controllers/section.controller.js";

// mergeParams: true so :pageId from the parent router is accessible
const router = Router({ mergeParams: true });

router.get("/", authenticate, listSections);
router.post("/", authenticate, validate(createSectionSchema), createSection);

// IMPORTANT: PUT /reorder MUST be registered before PUT /:sectionId
// otherwise Express matches "reorder" as a :sectionId value.
router.put("/reorder", authenticate, validate(reorderSectionsSchema), reorderSections);

router.put("/:sectionId", authenticate, validate(updateSectionSchema), updateSection);
router.delete("/:sectionId", authenticate, deleteSection);

export default router;
