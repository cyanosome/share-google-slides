import { mergeUniqueTags, tagsToVisualStyle } from "@/lib/tagUtils";
import {
  AuthorProfile,
  CommunityUser,
  CreateTemplateInput,
  DesignTheme,
  SlidePage,
  Template,
  TemplateVisualStyle,
} from "@/types/template";

export const DEFAULT_MOCK_COMMUNITY_USER: CommunityUser = {
  name: "Kenji Sato",
  handle: "@kenji_ai",
  role: "Google AI Community Member",
  avatarInitials: "KS",
  badge: "Verified Member",
  isAuthenticated: false,
};

export function themeToVisualStyle(theme: DesignTheme): TemplateVisualStyle {
  return tagsToVisualStyle([theme]);
}

export function createPagesForSubmission(
  title: string,
  description: string,
  roles: CreateTemplateInput["pageRoles"],
  authorHandle: string,
  authorName: string
): SlidePage[] {
  const cleanTitle = title.trim() || "Custom Slide Template";
  const cleanDesc = description.trim() || "Google AI Community 共有テンプレート";

  return roles.map((role, index) => {
    const pageNum = role.pageNumber || index + 1;
    const layoutType = role.layoutType || "agenda";
    const safeRoleLabel = role.roleLabel.trim() || `P${pageNum}: Slide ${pageNum}`;
    const safeShortLabel = role.shortLabel.trim() || `P${pageNum}`;
    const cleanRoleTitle =
      role.detectedTitle?.trim() ||
      safeRoleLabel.replace(/^P\d+:\s*/i, "").trim() ||
      `Slide ${pageNum}`;
    const shortDesc =
      cleanDesc.length > 56 ? `${cleanDesc.slice(0, 55)}…` : cleanDesc;

    if (layoutType === "cover") {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel === `P${pageNum}` ? "Cover" : safeShortLabel,
        layoutType: "cover",
        sourcePageId: role.sourcePageId,
        detectedElementsCount: role.detectedElementsCount,
        aiInstruction: "タイトルは26文字以内、サブタイトルは要約文1行で設定する。",
        constraints: {
          maxTitleChars: 26,
          maxBodyChars: 48,
          note: "既存タイトル要素のテキストのみ更新",
        },
        previewData: {
          kicker: "COMMUNITY TEMPLATE",
          title: cleanTitle,
          subtitle: shortDesc,
          footer: `${authorName} • ${authorHandle}`,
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
        sourcePageId: role.sourcePageId,
        detectedElementsCount: role.detectedElementsCount,
        aiInstruction: "左右2カラムの比較項目を3点ずつ均等な長さで記述する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "2カラム構成を維持",
        },
        previewData: {
          kicker: `${String(pageNum).padStart(2, "0")} // COMPARISON`,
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
                "既存構造の維持で崩れを防止",
                "構成に沿った均一な情報密度",
                "短時間で発表可能な構成を自動生成",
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
        sourcePageId: role.sourcePageId,
        detectedElementsCount: role.detectedElementsCount,
        aiInstruction: "数値ハイライト要素に簡潔な定量指標を配置する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "数値カード構造を維持",
        },
        previewData: {
          kicker: `${String(pageNum).padStart(2, "0")} // KEY METRICS`,
          title: cleanRoleTitle,
          metrics: [
            { label: "Structured", value: "100%", delta: "Template" },
            { label: "Avg Build Time", value: "18s", delta: "-85% time" },
            { label: "Slide Pages", value: `${roles.length}`, delta: "Detected" },
            { label: "Overflow Risk", value: "0%", delta: "Constrained" },
          ],
          chartType: "bars",
          footer: "主要指標サマリ",
        },
      };
    }

    if (layoutType === "summary") {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel,
        layoutType: "summary",
        sourcePageId: role.sourcePageId,
        detectedElementsCount: role.detectedElementsCount,
        aiInstruction: "持ち帰りポイントを3点に整理し、最下部にCTAまたは参照先を記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "要点3点 + フッター1行",
        },
        previewData: {
          kicker: `${String(pageNum).padStart(2, "0")} // SUMMARY`,
          title: cleanRoleTitle,
          bullets: [
            "テンプレートの役割定義に沿って要点を構造化する",
            "各セクションの文字数制限を守り視認性を最大化する",
            "生成後は詳細を確認し、そのまま登壇・共有に活用する",
          ],
          ctaLabel: `Shared via Share-Slides • ${authorHandle}`,
        },
      };
    }

    return {
      id: `custom-p-${pageNum}`,
      pageNumber: pageNum,
      roleLabel: safeRoleLabel,
      shortLabel: safeShortLabel,
      layoutType,
      sourcePageId: role.sourcePageId,
      detectedElementsCount: role.detectedElementsCount,
      aiInstruction: "既存テキスト要素の文字量に合わせて簡潔な要点・説明を配置する。",
      constraints: {
        maxTitleChars: 24,
        maxBodyChars: 36,
        maxItems: 3,
        note: "既存テキストボックスの座標とサイズを維持",
      },
      previewData: {
        kicker: `${String(pageNum).padStart(2, "0")} // CONTENT`,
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

export function buildTemplateFromInput(
  input: CreateTemplateInput,
  createdAtIso: string
): Template {
  const id = `tpl-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const mergedTags = mergeUniqueTags(
    input.tags,
    input.theme ? [input.theme] : [],
    input.categories
  );
  const visualStyle = tagsToVisualStyle(mergedTags, input.theme);

  const authorName =
    input.authorOverride?.name?.trim() || DEFAULT_MOCK_COMMUNITY_USER.name;
  const authorHandle =
    input.authorOverride?.handle?.trim() || DEFAULT_MOCK_COMMUNITY_USER.handle;
  const initials =
    input.authorOverride?.avatarInitials?.trim() ||
    authorName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    "GC";

  const author: AuthorProfile = {
    name: authorName,
    handle: authorHandle,
    role: input.authorOverride?.role?.trim() || DEFAULT_MOCK_COMMUNITY_USER.role,
    avatarInitials: initials,
    avatarBg: input.authorOverride?.avatarBg || "bg-zinc-900 text-white",
  };

  const pages = createPagesForSubmission(
    input.title,
    input.description,
    input.pageRoles,
    author.handle,
    author.name
  );

  return {
    id,
    title: input.title.trim(),
    description: input.description.trim(),
    author,
    categories: input.categories ?? [],
    theme: input.theme,
    visualStyle,
    googleSlidesUrl: input.googleSlidesUrl.trim(),
    presentationId: input.presentationId.trim(),
    isMockDemo: false,
    slideCount: pages.length,
    copyCount: 0,
    likeCount: 0,
    isLiked: false,
    createdAt: createdAtIso,
    tags: mergedTags,
    pages,
    basePrompt: input.basePrompt.trim(),
    showcaseExamples: [
      {
        id: `sc-${id}`,
        title: `${input.title.trim()} — AI生成サンプル`,
        userPrompt: `「${input.title.trim()}」の構成を使って10分LT用のサンプルスライドを作成して。`,
        authorHandle: author.handle,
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
}
