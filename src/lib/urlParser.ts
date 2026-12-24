import { getEffectiveTemplateTags } from "@/lib/tagUtils";
import { Template } from "@/types/template";

const PRESENTATION_ID_REGEX = /\/d\/([a-zA-Z0-9-_]+)/;
const RAW_ID_REGEX = /^[a-zA-Z0-9-_]{12,128}$/;

export function extractPresentationId(input: string): {
  id: string | null;
  source: "url" | "raw-id" | "empty" | "invalid";
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { id: null, source: "empty" };
  }

  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) || trimmed.includes(".") || trimmed.includes("/");

  if (looksLikeUrl) {
    const hasScheme = /^https?:\/\//i.test(trimmed);
    const isGoogleSlidesHost =
      /^https?:\/\/docs\.google\.com\/(?:a\/[^/]+\/)?presentation\b/i.test(trimmed) ||
      /^docs\.google\.com\/(?:a\/[^/]+\/)?presentation\b/i.test(trimmed) ||
      (!hasScheme && trimmed.startsWith("/"));

    if (!isGoogleSlidesHost) {
      return { id: null, source: "invalid" };
    }

    const match = trimmed.match(PRESENTATION_ID_REGEX);
    if (match && match[1] && match[1].length >= 6) {
      return { id: match[1], source: "url" };
    }

    return { id: null, source: "invalid" };
  }

  if (RAW_ID_REGEX.test(trimmed)) {
    return { id: trimmed, source: "raw-id" };
  }

  return { id: null, source: "invalid" };
}

export function formatShortPresentationId(id: string): string {
  if (id.length <= 10) return id;
  return `${id.slice(0, 8)}...`;
}

export function convertToTemplatePreviewUrl(urlOrId: string): string {
  const { id } = extractPresentationId(urlOrId);
  if (id) {
    return `https://docs.google.com/presentation/d/${id}/template/preview`;
  }
  return "https://docs.google.com/presentation/";
}

export function validateExplicitGoogleSlidesUrl(url: string): {
  valid: boolean;
  presentationId: string | null;
  normalizedUrl: string | null;
  previewUrl: string | null;
  error?: string;
} {
  const trimmed = url.trim();
  if (!trimmed) {
    return {
      valid: false,
      presentationId: null,
      normalizedUrl: null,
      previewUrl: null,
      error: "Google Slides の共有 URL を入力してください。",
    };
  }

  const parsed = extractPresentationId(trimmed);
  const isExplicitGoogleSlidesUrl =
    /^(?:https?:\/\/)?docs\.google\.com\/(?:a\/[^/]+\/)?presentation\b/i.test(trimmed);

  if (!parsed.id || parsed.source !== "url" || !isExplicitGoogleSlidesUrl) {
    return {
      valid: false,
      presentationId: null,
      normalizedUrl: null,
      previewUrl: null,
      error:
        "有効な Google Slides URL（例: https://docs.google.com/presentation/d/.../edit）を入力してください。",
    };
  }

  const normalizedUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  return {
    valid: true,
    presentationId: parsed.id,
    normalizedUrl,
    previewUrl: convertToTemplatePreviewUrl(normalizedUrl),
  };
}

export function buildDynamicAntigravityPrompt(
  template: Template,
  presentationId: string | null
): string {
  const targetId = presentationId?.trim() || "{{YOUR_PRESENTATION_ID}}";
  const tagsLine = getEffectiveTemplateTags(template)
    .slice(0, 6)
    .map((t) => `#${t}`)
    .join(" ");

  const pageRules = template.pages
    .map(
      (page) =>
        `  - ${page.roleLabel} [${page.layoutType}]:\n` +
        `    * 役割・出力指示: ${page.aiInstruction}\n` +
        `    * 文字数制約: タイトル最大${page.constraints.maxTitleChars}文字 / 本文最大${page.constraints.maxBodyChars}文字` +
        (page.constraints.maxItems ? ` / 要素数上限: ${page.constraints.maxItems}` : "") +
        ` (${page.constraints.note})`
    )
    .join("\n");

  return [
    `# Antigravity Google Slides Generation Prompt`,
    ``,
    `## 1. Target Presentation`,
    `- **Presentation ID**: \`${targetId}\``,
    `- **Template Name**: ${template.title} (${template.slideCount} pages)`,
    tagsLine ? `- **Tags**: ${tagsLine}` : null,
    ``,
    `## 2. Strict Layout Preservation Rules (完成済みスライド対応)`,
    `- 上記 Presentation ID の既存スライド（P1〜P${template.pages.length}）にある**既存テキスト要素（プレースホルダー・図形内テキスト・表セル）のみ**を置換してください。`,
    `- 新しいテキストボックス・図形・スライドの追加、要素の座標移動、フォントサイズ変更は行わないでください。`,
    `- 既存スライドの文字量を基準にし、各ページに指定された文字数上限を超えないよう体言止めと簡潔な表現で要約してください。`,
    ``,
    `## 3. Page-by-Page Structure`,
    pageRules,
    ``,
    `## 4. Template Author Guidelines`,
    template.basePrompt.trim(),
    ``,
    `## 5. あなたのテーマ・元原稿（ここを編集して実行）`,
    `以下のテーマで上記 ${template.pages.length} ページ構成のスライドテキストを作成し、Google Slides に反映してください：`,
    `- 発表タイトル案: [ここにテーマを記入]`,
    `- 想定聴衆 / 発表時間: [例: 社内エンジニア向け・15分LT]`,
    `- 伝えたい要点（3点）:`,
    `  1. [要点1]`,
    `  2. [要点2]`,
    `  3. [要点3]`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
