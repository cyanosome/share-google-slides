import { TemplateRepository } from "@/repositories/templateRepository";
import { CreateTemplateInput, Template } from "@/types/template";

export class RemoteApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "RemoteApiError";
    this.status = status;
    this.code = code;
  }
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
  } & T;

  if (!res.ok) {
    throw new RemoteApiError(
      res.status,
      payload.error ?? `API request failed (${res.status})`,
      payload.code
    );
  }

  return payload;
}

export class RemoteApiRepository implements TemplateRepository {
  async listTemplates(): Promise<Template[]> {
    const res = await fetch("/api/templates", { cache: "no-store" });
    const data = await parseJsonOrThrow<{ templates: Template[] }>(res);
    return data.templates;
  }

  async getTemplateById(id: string): Promise<Template | null> {
    const templates = await this.listTemplates();
    return templates.find((tpl) => tpl.id === id) ?? null;
  }

  async createTemplate(input: CreateTemplateInput): Promise<Template> {
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await parseJsonOrThrow<{ template: Template }>(res);
    return data.template;
  }

  async toggleLike(templateId: string): Promise<Template[]> {
    const res = await fetch(
      `/api/templates/${encodeURIComponent(templateId)}/like`,
      { method: "POST" }
    );
    const data = await parseJsonOrThrow<{ templates: Template[] }>(res);
    return data.templates;
  }

  async incrementCopyCount(templateId: string): Promise<Template[]> {
    const res = await fetch(
      `/api/templates/${encodeURIComponent(templateId)}/copy`,
      { method: "POST" }
    );
    const data = await parseJsonOrThrow<{ templates: Template[] }>(res);
    return data.templates;
  }
}
