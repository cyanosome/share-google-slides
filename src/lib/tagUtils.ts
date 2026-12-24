import { Template, TemplateVisualStyle } from "@/types/template";

export const DEFAULT_THEME_TAGS = ["ライト", "ダーク", "テック", "ミニマル"] as const;

export const DEFAULT_SUGGESTED_TAGS = [
  "LT・登壇",
  "技術解説",
  "プロダクトピッチ",
  "勉強会",
  "ダークモード",
  "ライト",
  "ダーク",
  "テック",
  "ミニマル",
] as const;

/**
 * Normalizes a tag string by stripping leading `#` characters and collapsing whitespace.
 */
export function normalizeTagName(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Formats a tag for display with a leading `#`.
 */
export function formatTagWithHash(raw: string): string {
  const clean = normalizeTagName(raw);
  return clean ? `#${clean}` : "";
}

/**
 * Deduplicates tags case-insensitively while preserving order.
 */
export function mergeUniqueTags(...lists: (readonly (string | undefined)[] | undefined)[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const list of lists) {
    if (!list) continue;
    for (const item of list) {
      if (!item) continue;
      const clean = normalizeTagName(item);
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(clean);
      }
    }
  }

  return result;
}

/**
 * Returns unified tags for a template, absorbing legacy `theme` and `categories`
 * so existing records remain searchable and visible without data loss.
 */
export function getEffectiveTemplateTags(template: Pick<Template, "tags" | "theme" | "categories">): string[] {
  return mergeUniqueTags(template.tags, template.theme ? [template.theme] : [], template.categories);
}

/**
 * Aggregates existing tags across templates ordered by frequency, plus default theme/category tags.
 */
export function collectTagSuggestions(templates: Pick<Template, "tags" | "theme" | "categories">[]): {
  tag: string;
  count: number;
}[] {
  const counts = new Map<string, { tag: string; count: number }>();

  for (const tpl of templates) {
    const tags = getEffectiveTemplateTags(tpl);
    for (const tag of tags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { tag, count: 1 });
      }
    }
  }

  for (const fallback of DEFAULT_SUGGESTED_TAGS) {
    const key = fallback.toLowerCase();
    if (!counts.has(key)) {
      counts.set(key, { tag: fallback, count: 0 });
    }
  }

  return Array.from(counts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag.localeCompare(b.tag, "ja");
  });
}

/**
 * Derives a SlideCanvas visualStyle from unified tags (with legacy theme fallback)
 * for Mock mode rendering.
 */
export function tagsToVisualStyle(
  tags: string[],
  legacyTheme?: string
): TemplateVisualStyle {
  const normalized = mergeUniqueTags(tags, legacyTheme ? [legacyTheme] : []).map((t) =>
    t.toLowerCase()
  );

  if (normalized.some((t) => t.includes("ダーク") || t === "dark" || t === "ダークモード")) {
    return "obsidian-terminal";
  }
  if (normalized.some((t) => t.includes("テック") || t === "tech")) {
    return "tech-blueprint";
  }
  if (normalized.some((t) => t.includes("ミニマル") || t === "minimal")) {
    return "swiss-research";
  }
  return "editorial-pitch";
}
