import { CreateTemplateInput, Template } from "@/types/template";

export interface TemplateRepository {
  listTemplates(): Promise<Template[]>;
  getTemplateById(id: string): Promise<Template | null>;
  createTemplate(input: CreateTemplateInput): Promise<Template>;
  toggleLike(templateId: string): Promise<Template[]>;
  incrementCopyCount(templateId: string): Promise<Template[]>;
  reset?(): void;
}
