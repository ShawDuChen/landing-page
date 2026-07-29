import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { listTemplates, getTemplate } from "../controllers/template.controller.js";

const router = Router();

router.get("/", authenticate, listTemplates);
router.get("/:id", authenticate, getTemplate);

export default router;
