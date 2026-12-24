import { SEED_TEMPLATES } from "@/data/seedTemplates";
import { DEFAULT_MOCK_COMMUNITY_USER } from "@/lib/templateBuilder";
import {
  buildDynamicAntigravityPrompt,
  convertToTemplatePreviewUrl,
  extractPresentationId,
  formatShortPresentationId,
  validateExplicitGoogleSlidesUrl,
} from "@/lib/urlParser";
import { LocalMockRepository } from "@/repositories/localMockRepository";
import { RemoteApiError, RemoteApiRepository } from "@/repositories/remoteApiRepository";
import { TemplateRepository } from "@/repositories/templateRepository";
import {
  CommunityUser,
  CreateTemplateInput,
  DataMode,
  DriveCopyResult,
  FilterCategory,
  SlideLayoutType,
  SortOption,
  Template,
  UrlAnalysisResult,
} from "@/types/template";

export {
  buildDynamicAntigravityPrompt,
  convertToTemplatePreviewUrl,
  extractPresentationId,
  formatShortPresentationId,
};

export function getDataMode(): DataMode {
  return process.env.NEXT_PUBLIC_DATA_MODE?.trim() === "remote" ? "remote" : "mock";
}

const localRepo = new LocalMockRepository();
const remoteRepo = new RemoteApiRepository();
let repositoryOverride: TemplateRepository | null = null;

export function setTemplateRepositoryForTesting(
  repo: TemplateRepository | null
): void {
  repositoryOverride = repo;
}

function getRepository(mode: DataMode = getDataMode()): TemplateRepository {
  if (repositoryOverride) return repositoryOverride;
  return mode === "remote" ? remoteRepo : localRepo;
}

export function analyzeGoogleSlidesUrl(url: string): UrlAnalysisResult {
  const validation = validateExplicitGoogleSlidesUrl(url);

  if (
    !validation.valid ||
    !validation.presentationId ||
    !validation.normalizedUrl ||
    !validation.previewUrl
  ) {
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
      error: validation.error,
    };
  }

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
    presentationId: validation.presentationId,
    normalizedUrl: validation.normalizedUrl,
    previewUrl: validation.previewUrl,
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
  getDataMode,

  getCurrentUser(): CommunityUser {
    return DEFAULT_MOCK_COMMUNITY_USER;
  },

  getInitialSeedTemplates(): Template[] {
    return SEED_TEMPLATES.map((tpl) => ({ ...tpl, isLiked: false }));
  },

  async listTemplates(): Promise<Template[]> {
    return getRepository().listTemplates();
  },

  async getTemplateById(id: string): Promise<Template | null> {
    return getRepository().getTemplateById(id);
  },

  async createTemplate(input: CreateTemplateInput): Promise<Template> {
    return getRepository().createTemplate(input);
  },

  async toggleLike(templateId: string): Promise<Template[]> {
    return getRepository().toggleLike(templateId);
  },

  async incrementCopyCount(templateId: string): Promise<Template[]> {
    return getRepository().incrementCopyCount(templateId);
  },

  async analyzeSlidesUrlRemote(url: string): Promise<UrlAnalysisResult> {
    const res = await fetch("/api/slides/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = (await res.json().catch(() => ({}))) as UrlAnalysisResult & {
      code?: string;
    };
    if (!res.ok) {
      throw new RemoteApiError(
        res.status,
        data.error ?? "Google Slides の解析に失敗しました。",
        data.code
      );
    }
    return data;
  },

  async copyTemplateToDrive(params: {
    presentationId: string;
    googleSlidesUrl?: string;
    title?: string;
  }): Promise<DriveCopyResult> {
    const res = await fetch("/api/drive/copy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = (await res.json().catch(() => ({}))) as DriveCopyResult & {
      error?: string;
      code?: string;
    };
    if (!res.ok) {
      throw new RemoteApiError(
        res.status,
        data.error ?? "Google Drive への複製に失敗しました。",
        data.code
      );
    }
    return data;
  },

  filterAndSortTemplates(
    templates: Template[],
    options: {
      query: string;
      category: FilterCategory;
      sortBy: SortOption;
      includeMockDemos?: boolean;
    }
  ): Template[] {
    const normalizedQuery = options.query.trim().toLowerCase();
    const includeMockDemos = options.includeMockDemos ?? true;

    const filtered = templates.filter((tpl) => {
      if (!includeMockDemos && tpl.isMockDemo) {
        return false;
      }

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

  resetPersistedState(): void {
    localRepo.reset();
  },
};
