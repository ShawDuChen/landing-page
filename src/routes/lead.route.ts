import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { listLeadsSchema } from "../validators/lead.validator.js";
import { getLeads, exportLeads } from "../controllers/lead.controller.js";

// mergeParams: true so :pageId from the parent router is accessible
const router = Router({ mergeParams: true });

// IMPORTANT: GET /export MUST be registered before GET / with query params
// to avoid Express treating "export" as a sub-path conflict.
// (Here there is no :id param so order matters less, but kept explicit for clarity.)

/**
 * GET /pages/:pageId/leads/export
 * Exports all leads for a landing page as a CSV file.
 * Req 13.3, 13.4, 13.5, 13.6
 */
router.get("/export", authenticate, exportLeads);

/**
 * GET /pages/:pageId/leads
 * Returns a paginated list of leads for a landing page.
 * Req 13.1, 13.2, 13.5, 13.6
 */
router.get("/", authenticate, validate(listLeadsSchema, "query"), getLeads);

export default router;
