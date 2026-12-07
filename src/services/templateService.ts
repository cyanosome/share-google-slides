import { SEED_TEMPLATES } from "@/data/seedTemplates";
import {
  CommunityUser,
  CreateTemplateInput,
  DesignTheme,
  FilterCategory,
  SlideLayoutType,
  SlidePage,
  SortOption,
  Template,
  TemplateVisualStyle,
  UrlAnalysisResult,
} from "@/types/template";

const STORAGE_KEY = "slidecraft_antigravity_state_v1";

interface PersistedState {
  customTemplates: Template[];
  likedIds: string[];
  likeDeltas: Record<string, number>;
  copyDeltas: Record<string, number>;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  customTemplates: [],
  likedIds: [],
  likeDeltas: {},
  copyDeltas: {},
};

const MOCK_COMMUNITY_USER: CommunityUser = {
  name: "Kenji Sato",
  handle: "@kenji_ai",
  role: "Google AI Community Member",
  avatarInitials: "KS",
  badge: "Verified Member",
};

const PRESENTATION_ID_REGEX = /\/d\/([a-zA-Z0-9-_]+)/;
const RAW_ID_REGEX = /^[a-zA-Z0-9-_]{12,128}$/;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readPersistedState(): PersistedState {
  if (!isBrowser()) {
    return { ...DEFAULT_PERSISTED_STATE };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PERSISTED_STATE };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      customTemplates: Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [],
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
      likeDeltas:
        parsed.likeDeltas && typeof parsed.likeDeltas === "object" ? parsed.likeDeltas : {},
      copyDeltas:
        parsed.copyDeltas && typeof parsed.copyDeltas === "object" ? parsed.copyDeltas : {},
    };
  } catch {
    return { ...DEFAULT_PERSISTED_STATE };
  }
}

function writePersistedState(state: PersistedState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage restriction errors gracefully in MVP mock mode
  }
}

function hydrateTemplate(template: Template, state: PersistedState): Template {
  const likeDelta = state.likeDeltas[template.id] ?? 0;
  const copyDelta = state.copyDeltas[template.id] ?? 0;
  const isLiked = state.likedIds.includes(template.id);

  return {
    ...template,
    likeCount: Math.max(0, template.likeCount + likeDelta),
    copyCount: Math.max(0, template.copyCount + copyDelta),
    isLiked,
  };
}

export function extractPresentationId(input: string): {
  id: string | null;
  source: "url" | "raw-id" | "empty" | "invalid";
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { id: null, source: "empty" };
  }

  // If input looks like a URL with scheme or domain, verify it is Google Slides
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

  // Direct Presentation ID paste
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

export function buildDynamicAntigravityPrompt(
  template: Template,
  presentationId: string | null
): string {
  const targetId = presentationId?.trim() || "{{YOUR_PRESENTATION_ID}}";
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
    `- **Template Name**: ${template.title}`,
    `- **Design Theme**: ${template.theme} (${template.slideCount} pages)`,
    ``,
    `## 2. Strict Layout Preservation Rules`,
    `- 上記 Presentation ID の既存スライド（P1〜P${template.pages.length}）にある**既存プレースホルダーのみ**を置換してください。`,
    `- 新しいテキストボックス・図形・スライドの追加、要素の座標移動、フォントサイズ変更は行わないでください。`,
    `- 各ページに指定された文字数上限を超えないよう、体言止めと簡潔な表現で要約してください。`,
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
  ].join("\n");
}

function themeToVisualStyle(theme: DesignTheme): TemplateVisualStyle {
  switch (theme) {
    case "ダーク":
      return "obsidian-terminal";
    case "テック":
      return "tech-blueprint";
    case "ミニマル":
      return "swiss-research";
    case "ライト":
    default:
      return "editorial-pitch";
  }
}

function createDefaultPagesForSubmission(
  title: string,
  description: string,
  theme: DesignTheme,
  roles: CreateTemplateInput["pageRoles"]
): SlidePage[] {
  const cleanTitle = title.trim() || "Custom Slide Template";
  const cleanDesc = description.trim() || "Google AI Community 共有テンプレート";

  return roles.map((role, index) => {
    const pageNum = role.pageNumber || index + 1;
    const layoutType = role.layoutType || "agenda";
    const safeRoleLabel = role.roleLabel.trim() || `P${pageNum}: Slide ${pageNum}`;
    const safeShortLabel = role.shortLabel.trim() || `P${pageNum}`;
    const cleanRoleTitle =
      safeRoleLabel.replace(/^P\d+:\s*/i, "").trim() || `Section ${pageNum}`;
    const shortDesc =
      cleanDesc.length > 56 ? `${cleanDesc.slice(0, 55)}…` : cleanDesc;

    if (layoutType === "cover" || pageNum === 1) {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel === `P${pageNum}` ? "Cover" : safeShortLabel,
        layoutType: "cover",
        aiInstruction: "タイトルは26文字以内、サブタイトルは要約文1行で設定する。",
        constraints: {
          maxTitleChars: 26,
          maxBodyChars: 48,
          note: "マスタータイトル枠のみ更新",
        },
        previewData: {
          kicker: `COMMUNITY TEMPLATE // ${theme.toUpperCase()}`,
          title: cleanTitle,
          subtitle: shortDesc,
          footer: `${MOCK_COMMUNITY_USER.name} • ${MOCK_COMMUNITY_USER.handle}`,
        },
      };
    }

    if (layoutType === "comparison") {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel,
        layoutType: "comparison",
        aiInstruction: "左右2カラムの比較項目を3点ずつ均等な長さで記述する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "2カラム各3項目固定",
        },
        previewData: {
          kicker: `0${pageNum - 1} // COMPARISON`,
          title: cleanRoleTitle,
          columns: [
            {
              heading: "Current Approach",
              tag: "BEFORE",
              accent: "muted",
              points: [
                "手作業によるレイアウト微調整",
                "ページごとに文字量が不均一",
                "フォーマット統一に時間がかかる",
              ],
            },
            {
              heading: "With Template",
              tag: "AFTER",
              accent: "primary",
              points: [
                "プレースホルダー制約で崩れを防止",
                "構成に沿った均一な情報密度",
                "1分で発表可能な構成を自動生成",
              ],
            },
          ],
        },
      };
    }

    if (layoutType === "metrics") {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel,
        layoutType: "metrics",
        aiInstruction: "4つの数値ハイライトカードに簡潔な定量指標を配置する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "数値カード4枚固定",
        },
        previewData: {
          kicker: `0${pageNum - 1} // KEY METRICS`,
          title: cleanRoleTitle,
          metrics: [
            { label: "Layout Score", value: "94%", delta: "Ready" },
            { label: "Avg Build Time", value: "18s", delta: "-85% time" },
            { label: "Slide Pages", value: `${roles.length}`, delta: "Structured" },
            { label: "Overflow Risk", value: "0%", delta: "Constrained" },
          ],
          chartType: "bars",
          footer: "プレースホルダー検証に基づく主要指標サマリ",
        },
      };
    }

    if (layoutType === "summary" || pageNum === roles.length) {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel,
        layoutType: "summary",
        aiInstruction: "持ち帰りポイントを3点に整理し、最下部にCTAまたは参照先を記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "3箇条書き + フッター1行",
        },
        previewData: {
          kicker: `0${pageNum - 1} // SUMMARY`,
          title: cleanRoleTitle,
          bullets: [
            "テンプレートの役割定義に沿って要点を構造化する",
            "各セクションの文字数制限を守り視認性を最大化する",
            "生成後は詳細を確認し、そのまま登壇・共有に活用する",
          ],
          ctaLabel: `Shared via SlideCraft • ${MOCK_COMMUNITY_USER.handle}`,
        },
      };
    }

    return {
      id: `custom-p-${pageNum}`,
      pageNumber: pageNum,
      roleLabel: safeRoleLabel,
      shortLabel: safeShortLabel,
      layoutType: "agenda",
      aiInstruction: "主要なポイントを3項目に整理し、各項目に短い補足説明を添える。",
      constraints: {
        maxTitleChars: 24,
        maxBodyChars: 36,
        maxItems: 3,
        note: "3項目リスト構造を維持",
      },
      previewData: {
        kicker: `0${pageNum - 1} // OUTLINE`,
        title: cleanRoleTitle,
        agendaItems: [
          {
            num: "01",
            title: "背景と課題の整理",
            detail: "解決したいコア課題を明確に定義",
            duration: "Part 1",
          },
          {
            num: "02",
            title: "設計アプローチと構成",
            detail: "再現性の高い構造化手法を解説",
            duration: "Part 2",
          },
          {
            num: "03",
            title: "実践結果とネクストステップ",
            detail: "検証成果と今後の展開を共有",
            duration: "Part 3",
          },
        ],
      },
    };
  });
}

export function analyzeGoogleSlidesUrl(url: string): UrlAnalysisResult {
  const trimmed = url.trim();
  const parsed = extractPresentationId(trimmed);

  if (!trimmed) {
    return {
      valid: false,
      presentationId: null,
      normalizedUrl: null,
      previewUrl: null,
      score: 0,
      detectedPageCount: 0,
      summaryText: "",
      checks: [],
      suggestedPages: [],
      suggestedPrompt: "",
      error: "Google Slides の共有 URL を入力してください。",
    };
  }

  const isExplicitGoogleSlidesUrl =
    /^(?:https?:\/\/)?docs\.google\.com\/(?:a\/[^/]+\/)?presentation\b/i.test(trimmed);

  if (!parsed.id || parsed.source !== "url" || !isExplicitGoogleSlidesUrl) {
    return {
      valid: false,
      presentationId: null,
      normalizedUrl: null,
      previewUrl: null,
      score: 0,
      detectedPageCount: 0,
      summaryText: "",
      checks: [],
      suggestedPages: [],
      suggestedPrompt: "",
      error:
        "有効な Google Slides URL（例: https://docs.google.com/presentation/d/.../edit）を入力してください。",
    };
  }

  const normalizedUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const suggestedPages: {
    pageNumber: number;
    roleLabel: string;
    shortLabel: string;
    layoutType: SlideLayoutType;
  }[] = [
    { pageNumber: 1, roleLabel: "P1: Cover / Title", shortLabel: "Cover", layoutType: "cover" },
    {
      pageNumber: 2,
      roleLabel: "P2: Agenda (3 items)",
      shortLabel: "Agenda",
      layoutType: "agenda",
    },
    {
      pageNumber: 3,
      roleLabel: "P3: Before & After Comparison",
      shortLabel: "Compare",
      layoutType: "comparison",
    },
    {
      pageNumber: 4,
      roleLabel: "P4: Key Metrics (4 cards)",
      shortLabel: "Metrics",
      layoutType: "metrics",
    },
    {
      pageNumber: 5,
      roleLabel: "P5: Summary & Next Steps",
      shortLabel: "Summary",
      layoutType: "summary",
    },
  ];

  const suggestedPrompt = [
    `各ページの既存プレースホルダー（タイトル・本文・比較カード）のテキストのみを書き換えてください。`,
    `- テキストボックスの新規作成・移動・フォントサイズ変更は禁止`,
    `- 見出しは全角24文字以内、箇条書きは各項目34文字以内で統一すること`,
  ].join("\n");

  return {
    valid: true,
    presentationId: parsed.id,
    normalizedUrl,
    previewUrl: convertToTemplatePreviewUrl(normalizedUrl),
    score: 94,
    detectedPageCount: 5,
    summaryText: "Antigravity Ready スコア: 94/100（タイトル・本文プレースホルダー正常検出）",
    checks: [
      {
        label: "タイトル・本文プレースホルダー正常検出",
        status: "passed",
        detail: "5/5 スライドでマスターレイアウト由来の TEXT_BOX ID を確認",
      },
      {
        label: "セーフマージン & 文字溢れ境界チェック",
        status: "passed",
        detail: "16:9 キャンバス内の最小余白 48px 以上を確保",
      },
      {
        label: "フォント階層の自動認識",
        status: "passed",
        detail: "見出し / 本文 / キャプションの3段階階層が明確",
      },
    ],
    suggestedPages,
    suggestedPrompt,
  };
}

export const templateService = {
  getCurrentUser(): CommunityUser {
    return MOCK_COMMUNITY_USER;
  },

  getInitialSeedTemplates(): Template[] {
    return SEED_TEMPLATES.map((tpl) => ({ ...tpl, isLiked: false }));
  },

  getTemplates(): Template[] {
    const state = readPersistedState();
    const combined = [...state.customTemplates, ...SEED_TEMPLATES];
    return combined.map((tpl) => hydrateTemplate(tpl, state));
  },

  getTemplateById(id: string): Template | undefined {
    return this.getTemplates().find((tpl) => tpl.id === id);
  },

  filterAndSortTemplates(
    templates: Template[],
    options: {
      query: string;
      category: FilterCategory;
      sortBy: SortOption;
    }
  ): Template[] {
    const normalizedQuery = options.query.trim().toLowerCase();

    const filtered = templates.filter((tpl) => {
      const categoryMatch =
        options.category === "すべて" || tpl.categories.includes(options.category);

      if (!categoryMatch) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        tpl.title,
        tpl.description,
        tpl.author.name,
        tpl.author.handle,
        tpl.theme,
        ...tpl.categories,
        ...tpl.tags,
        ...tpl.pages.map((p) => p.roleLabel),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });

    return [...filtered].sort((a, b) => {
      if (options.sortBy === "popular") {
        if (b.copyCount !== a.copyCount) return b.copyCount - a.copyCount;
        if (b.likeCount !== a.likeCount) return b.likeCount - a.likeCount;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (options.sortBy === "compatibility") {
        if (b.antigravityScore !== a.antigravityScore) {
          return b.antigravityScore - a.antigravityScore;
        }
        return b.copyCount - a.copyCount;
      }
      // "newest"
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  },

  toggleLike(templateId: string): Template[] {
    const state = readPersistedState();
    const alreadyLiked = state.likedIds.includes(templateId);

    const nextLikedIds = alreadyLiked
      ? state.likedIds.filter((id) => id !== templateId)
      : [...state.likedIds, templateId];

    const currentDelta = state.likeDeltas[templateId] ?? 0;
    const nextDelta = alreadyLiked ? currentDelta - 1 : currentDelta + 1;

    const nextState: PersistedState = {
      ...state,
      likedIds: nextLikedIds,
      likeDeltas: {
        ...state.likeDeltas,
        [templateId]: nextDelta,
      },
    };

    writePersistedState(nextState);
    return this.getTemplates();
  },

  incrementCopyCount(templateId: string): Template[] {
    const state = readPersistedState();
    const currentDelta = state.copyDeltas[templateId] ?? 0;

    const nextState: PersistedState = {
      ...state,
      copyDeltas: {
        ...state.copyDeltas,
        [templateId]: currentDelta + 1,
      },
    };

    writePersistedState(nextState);
    return this.getTemplates();
  },

  createTemplate(input: CreateTemplateInput): Template {
    const state = readPersistedState();
    const maxExistingTime = [...state.customTemplates, ...SEED_TEMPLATES].reduce(
      (maxTs, tpl) => Math.max(maxTs, new Date(tpl.createdAt).getTime() || 0),
      0
    );
    const now = new Date(Math.max(Date.now(), maxExistingTime + 1000)).toISOString();
    const id = `tpl-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const visualStyle = themeToVisualStyle(input.theme);
    const pages = createDefaultPagesForSubmission(
      input.title,
      input.description,
      input.theme,
      input.pageRoles
    );

    const newTemplate: Template = {
      id,
      title: input.title.trim(),
      description: input.description.trim(),
      author: {
        name: MOCK_COMMUNITY_USER.name,
        handle: MOCK_COMMUNITY_USER.handle,
        role: MOCK_COMMUNITY_USER.role,
        avatarInitials: MOCK_COMMUNITY_USER.avatarInitials,
        avatarBg: "bg-zinc-900 text-white",
      },
      categories: input.categories.length > 0 ? input.categories : ["LT・登壇"],
      theme: input.theme,
      visualStyle,
      googleSlidesUrl: input.googleSlidesUrl.trim(),
      presentationId: input.presentationId.trim(),
      isMockDemo: false,
      antigravityScore: input.antigravityScore,
      slideCount: pages.length,
      copyCount: 0,
      likeCount: 0,
      isLiked: false,
      createdAt: now,
      tags: [...input.categories, input.theme, "コミュニティ投稿"],
      pages,
      basePrompt: input.basePrompt.trim(),
      showcaseExamples: [
        {
          id: `sc-${id}`,
          title: `${input.title.trim()} — AI生成サンプル`,
          userPrompt: `「${input.title.trim()}」の構成を使って10分LT用のサンプルスライドを作成して。`,
          authorHandle: MOCK_COMMUNITY_USER.handle,
          generatedNote: "プレースホルダー構造検証済み • レイアウト崩れなし",
          layoutCheckLabel: "Layout Integrity Verified",
          slides: pages.slice(0, 3).map((page) => ({
            pageNumber: page.pageNumber,
            roleLabel: page.roleLabel,
            shortLabel: page.shortLabel,
            layoutType: page.layoutType,
            previewData: page.previewData,
          })),
        },
      ],
    };

    const nextState: PersistedState = {
      ...state,
      customTemplates: [newTemplate, ...state.customTemplates],
    };
    writePersistedState(nextState);
    return hydrateTemplate(newTemplate, nextState);
  },

  resetPersistedState(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(STORAGE_KEY);
  },
};
