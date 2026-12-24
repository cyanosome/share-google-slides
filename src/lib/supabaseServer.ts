import { mergeUniqueTags, tagsToVisualStyle } from "@/lib/tagUtils";
import { CreateTemplateInput, Template } from "@/types/template";

export interface SupabaseConfig {
  baseUrl: string;
  secretKey: string;
}

export class SupabaseNotConfiguredError extends Error {
  constructor(
    message = "Supabase 環境変数（SUPABASE_URL / SUPABASE_SECRET_KEY）が未設定です。"
  ) {
    super(message);
    this.name = "SupabaseNotConfiguredError";
  }
}

export class SupabaseSchemaMissingError extends Error {
  constructor(
    message = "Supabase に templates テーブルが見つかりません。supabase/schema.sql を SQL Editor で実行してください。"
  ) {
    super(message);
    this.name = "SupabaseSchemaMissingError";
  }
}

interface SupabaseTemplateRow {
  id: string;
  title: string;
  description: string;
  author: Template["author"];
  categories: Template["categories"];
  theme?: string | null;
  visual_style: Template["visualStyle"];
  google_slides_url: string;
  presentation_id: string;
  is_mock_demo: boolean;
  slide_count: number;
  copy_count: number;
  like_count: number;
  created_at: string;
  tags: string[];
  pages: Template["pages"];
  base_prompt: string;
  showcase_examples: Template["showcaseExamples"];
  created_by_email?: string | null;
}

/**
 * Normalizes SUPABASE_URL to its origin so values ending in `/rest/v1/` work seamlessly.
 */
export function normalizeSupabaseOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed);
  return parsed.origin;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!rawUrl || !secretKey) {
    return null;
  }

  try {
    return {
      baseUrl: normalizeSupabaseOrigin(rawUrl),
      secretKey,
    };
  } catch {
    return null;
  }
}

async function supabaseFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new SupabaseNotConfiguredError();
  }

  const headers = new Headers(init.headers);
  headers.set("apikey", cfg.secretKey);
  headers.set("Authorization", `Bearer ${cfg.secretKey}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${cfg.baseUrl}/rest/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    if (text.includes("PGRST205") || text.includes("42P01")) {
      throw new SupabaseSchemaMissingError();
    }
    throw new Error(`Supabase API error (${res.status}): ${text.slice(0, 300)}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const rawText = await res.text();
  if (!rawText) {
    return undefined as T;
  }
  return JSON.parse(rawText) as T;
}

function rowToTemplate(row: SupabaseTemplateRow, likedIds: Set<string>): Template {
  const unifiedTags = mergeUniqueTags(
    row.tags ?? [],
    row.theme ? [row.theme] : [],
    row.categories ?? []
  );

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    author: row.author,
    categories: row.categories ?? [],
    theme: row.theme ?? undefined,
    visualStyle: row.visual_style ?? tagsToVisualStyle(unifiedTags, row.theme ?? undefined),
    googleSlidesUrl: row.google_slides_url,
    presentationId: row.presentation_id,
    isMockDemo: Boolean(row.is_mock_demo),
    slideCount: row.slide_count,
    copyCount: row.copy_count,
    likeCount: row.like_count,
    isLiked: likedIds.has(row.id),
    createdAt: row.created_at,
    tags: unifiedTags,
    pages: row.pages ?? [],
    basePrompt: row.base_prompt,
    showcaseExamples: row.showcase_examples ?? [],
  };
}

function templateToRow(
  tpl: Template,
  createdByEmail?: string
): SupabaseTemplateRow {
  const unifiedTags = mergeUniqueTags(
    tpl.tags,
    tpl.theme ? [tpl.theme] : [],
    tpl.categories
  );

  return {
    id: tpl.id,
    title: tpl.title,
    description: tpl.description,
    author: tpl.author,
    categories: tpl.categories,
    // Keep legacy `theme` column populated for compatibility with existing DB constraints
    theme: tpl.theme || unifiedTags[0] || "一般",
    visual_style: tpl.visualStyle,
    google_slides_url: tpl.googleSlidesUrl,
    presentation_id: tpl.presentationId,
    is_mock_demo: Boolean(tpl.isMockDemo),
    slide_count: tpl.slideCount,
    copy_count: tpl.copyCount,
    like_count: tpl.likeCount,
    created_at: tpl.createdAt,
    tags: unifiedTags,
    pages: tpl.pages,
    base_prompt: tpl.basePrompt,
    showcase_examples: tpl.showcaseExamples,
    created_by_email: createdByEmail ?? null,
  };
}

/**
 * Lists templates from Supabase without inserting sample/seed data when empty.
 */
export async function listSupabaseTemplates(
  userKey?: string | null
): Promise<Template[]> {
  const rows = await supabaseFetch<SupabaseTemplateRow[]>(
    "/templates?select=*&order=created_at.desc"
  );
  const likedIds = new Set<string>();

  if (userKey && rows.length > 0) {
    const likes = await supabaseFetch<{ template_id: string }[]>(
      `/template_likes?select=template_id&user_key=eq.${encodeURIComponent(userKey)}`
    );
    likes.forEach((l) => likedIds.add(l.template_id));
  }

  return rows.map((row) => rowToTemplate(row, likedIds));
}

export async function getSupabaseTemplateById(
  id: string,
  userKey?: string | null
): Promise<Template | null> {
  const rows = await supabaseFetch<SupabaseTemplateRow[]>(
    `/templates?select=*&id=eq.${encodeURIComponent(id)}&limit=1`
  );
  if (rows.length === 0) return null;

  const likedIds = new Set<string>();
  if (userKey) {
    const likes = await supabaseFetch<{ template_id: string }[]>(
      `/template_likes?select=template_id&template_id=eq.${encodeURIComponent(id)}&user_key=eq.${encodeURIComponent(userKey)}`
    );
    likes.forEach((l) => likedIds.add(l.template_id));
  }

  return rowToTemplate(rows[0], likedIds);
}

export async function insertSupabaseTemplate(
  template: Template,
  createdByEmail?: string
): Promise<Template> {
  const row = templateToRow(template, createdByEmail);
  const inserted = await supabaseFetch<SupabaseTemplateRow[]>("/templates", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(row),
  });
  return rowToTemplate(inserted[0] ?? row, new Set());
}

export async function toggleSupabaseTemplateLike(
  templateId: string,
  userKey: string
): Promise<Template[]> {
  await supabaseFetch<{ liked: boolean; like_count: number }[]>(
    "/rpc/toggle_template_like",
    {
      method: "POST",
      body: JSON.stringify({
        p_template_id: templateId,
        p_user_key: userKey,
      }),
    }
  );
  return listSupabaseTemplates(userKey);
}

export async function incrementSupabaseTemplateCopy(
  templateId: string,
  userKey?: string | null
): Promise<Template[]> {
  await supabaseFetch<number>("/rpc/increment_template_copy", {
    method: "POST",
    body: JSON.stringify({
      p_template_id: templateId,
    }),
  });
  return listSupabaseTemplates(userKey);
}

export type { CreateTemplateInput };
