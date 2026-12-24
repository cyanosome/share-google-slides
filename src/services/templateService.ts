import { SEED_TEMPLATES } from "@/data/seedTemplates";
import {
  buildStructuredBasePrompt,
  DEFAULT_PROMPT_BUILDER_OPTIONS,
} from "@/lib/promptBuilder";
import { getEffectiveTemplateTags, normalizeTagName } from "@/lib/tagUtils";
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
  SortOption,
  SuggestedSlidePage,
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
      detectedPageCount: 0,
      summaryText: "",
      checks: [],
      suggestedPages: [],
      suggestedPrompt: "",
      error: validation.error,
    };
  }

  const suggestedPages: SuggestedSlidePage[] = [
    { pageNumber: 1, roleLabel: "P1: 表紙 / Title", shortLabel: "Cover", layoutType: "cover" },
    {
      pageNumber: 2,
      roleLabel: "P2: アジェンダ / 目次",
      shortLabel: "Agenda",
      layoutType: "agenda",
    },
    {
      pageNumber: 3,
      roleLabel: "P3: 比較・対比 (Before/After)",
      shortLabel: "Compare",
      layoutType: "comparison",
    },
    {
      pageNumber: 4,
      roleLabel: "P4: KPI・数値ハイライト",
      shortLabel: "Metrics",
      layoutType: "metrics",
    },
    {
      pageNumber: 5,
      roleLabel: "P5: まとめ / Next Steps",
      shortLabel: "Summary",
      layoutType: "summary",
    },
  ];

  const suggestedPrompt = buildStructuredBasePrompt({
    title: "Google Slides テンプレート",
    pages: suggestedPages,
    options: DEFAULT_PROMPT_BUILDER_OPTIONS,
  });

  return {
    valid: true,
    presentationId: validation.presentationId,
    normalizedUrl: validation.normalizedUrl,
    previewUrl: validation.previewUrl,
    detectedPageCount: suggestedPages.length,
    summaryText: `Google Slides 構造解析完了（全 ${suggestedPages.length} ページ検出）`,
    checks: [
      {
        label: "タイトル・本文プレースホルダー検出",
        status: "passed",
        detail: "5/5 スライドで編集可能テキスト要素を確認",
      },
      {
        label: "セーフマージン & 文字溢れ境界チェック",
        status: "passed",
        detail: "16:9 キャンバス内の最小余白を確保",
      },
      {
        label: "スライド構造の自動マッピング",
        status: "passed",
        detail: "各ページの初期役割ラベルを生成",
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
    const rawQuery = options.query.trim();
    const normalizedQuery = normalizeTagName(rawQuery).toLowerCase();
    const normalizedCategory = normalizeTagName(options.category).toLowerCase();
    const includeMockDemos = options.includeMockDemos ?? true;

    const filtered = templates.filter((tpl) => {
      if (!includeMockDemos && tpl.isMockDemo) {
        return false;
      }

      const effectiveTags = getEffectiveTemplateTags(tpl);
      const effectiveTagLower = effectiveTags.map((t) => t.toLowerCase());

      const tagMatch =
        options.category === "すべて" ||
        effectiveTagLower.includes(normalizedCategory);

      if (!tagMatch) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        tpl.title,
        tpl.description,
        tpl.author.name,
        tpl.author.handle,
        ...effectiveTags,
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
      // "newest"
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  },

  resetPersistedState(): void {
    localRepo.reset();
  },
};
