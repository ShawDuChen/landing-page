import { TemplateRepository } from "../repositories/template.repository.js";
import { AppError } from "../utils/AppError.js";

export class TemplateService {
  constructor(private readonly templateRepo = new TemplateRepository()) {}

  /** List all active templates, optionally filtered by category. */
  listTemplates(category?: string) {
    return this.templateRepo.findAllActive(category);
  }

  /** Get a single active template with full config. */
  async getTemplate(id: number) {
    const template = await this.templateRepo.findActiveById(id);
    if (!template) throw new AppError(404, "模板不存在");
    return template;
  }
}
