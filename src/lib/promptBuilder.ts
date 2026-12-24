import {
  PromptBuilderOptions,
  PromptTone,
  SlideLayoutType,
  SuggestedSlidePage,
} from "@/types/template";

export const ROLE_PRESETS: {
  value: SlideLayoutType;
  label: string;
  shortLabel: string;
}[] = [
  { value: "cover", label: "表紙 / Title", shortLabel: "Cover" },
  { value: "agenda", label: "アジェンダ / 目次", shortLabel: "Agenda" },
  { value: "comparison", label: "比較・対比 (Before/After)", shortLabel: "Compare" },
  { value: "metrics", label: "KPI・数値ハイライト", shortLabel: "Metrics" },
  { value: "diagram", label: "構成図・フロー", shortLabel: "Diagram" },
  { value: "code", label: "コード・設定解説", shortLabel: "Code" },
  { value: "timeline", label: "タイムライン・手順", shortLabel: "Timeline" },
  { value: "summary", label: "まとめ / Next Steps", shortLabel: "Summary" },
  { value: "custom", label: "自由記述 (カスタム)", shortLabel: "Custom" },
];

export const PROMPT_TONE_OPTIONS: {
  value: PromptTone;
  label: string;
  instruction: string;
}[] = [
  {
    value: "tech_lt",
    label: "技術LT・解説向け",
    instruction: "専門用語（英語表記）は正確に維持し、結論と要点を端的にまとめること",
  },
  {
    value: "pitch",
    label: "プロダクトピッチ向け",
    instruction: "課題→解決策→定量インパクトの流れを意識し、体言止めと数値強調を優先すること",
  },
  {
    value: "workshop",
    label: "勉強会・ハンズオン向け",
    instruction: "参加者が迷わないよう手順・前提条件・補足を平易な日本語で簡潔に記すこと",
  },
  {
    value: "report",
    label: "リサーチ・報告向け",
    instruction: "主張と根拠（条件・数値・制約）を明確に切り分けて客観的に記述すること",
  },
];

export const DEFAULT_PROMPT_BUILDER_OPTIONS: PromptBuilderOptions = {
  tone: "tech_lt",
  preserveLayout: true,
  noNewElements: true,
  replaceInPlace: true,
  conciseBullets: true,
};

/**
 * Zero-LLM-cost deterministic prompt assembler.
 * Designed so even finished Google Slides decks (with custom shapes, tables, or text boxes)
 * work reliably when Antigravity replaces text in place.
 */
export function buildStructuredBasePrompt(params: {
  title?: string;
  pages: SuggestedSlidePage[];
  options: PromptBuilderOptions;
}): string {
  const deckName = params.title?.trim() || "対象テンプレート";
  const pageCount = params.pages.length;
  const toneMeta =
    PROMPT_TONE_OPTIONS.find((t) => t.value === params.options.tone) ??
    PROMPT_TONE_OPTIONS[0];

  const rules: string[] = [];
  if (params.options.replaceInPlace) {
    rules.push(
      "- 完成済みスライド内の既存テキスト要素（プレースホルダー・図形・表セル）をそのまま見本として扱い、同程度の文字量で内容を差し替えること"
    );
  }
  if (params.options.preserveLayout) {
    rules.push(
      "- 既存要素の座標・サイズ・フォントサイズ・配色・図形配置は一切変更しないこと"
    );
  }
  if (params.options.noNewElements) {
    rules.push(
      "- 新しいスライドの追加、新規テキストボックス・図形の作成、既存要素の削除は禁止"
    );
  }
  if (params.options.conciseBullets) {
    rules.push(
      "- 見出しは25文字以内、箇条書きは体言止めで各35文字以内を目安に要約し、文字溢れを防ぐこと"
    );
  }
  rules.push(`- トーン方針（${toneMeta.label}）: ${toneMeta.instruction}`);

  const pageLines = params.pages.map((p) => {
    const elemNote =
      typeof p.detectedElementsCount === "number" && p.detectedElementsCount > 0
        ? ` / 既存要素 ${p.detectedElementsCount} 個のテキストを差し替え`
        : "";
    return `  - ${p.roleLabel} [${p.layoutType}]${elemNote}`;
  });

  return [
    `Google Slides「${deckName}」（全${pageCount}ページ）の既存レイアウトを保ったまま、テキスト内容のみを新しいテーマに合わせて書き換えてください。`,
    ...rules,
    "",
    "ページ別の役割ガイド:",
    ...pageLines,
  ].join("\n");
}
