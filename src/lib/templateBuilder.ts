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

export function createPagesForSubmission(
  title: string,
  description: string,
  theme: DesignTheme,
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
      `Section ${pageNum}`;
    const shortDesc =
      cleanDesc.length > 56 ? `${cleanDesc.slice(0, 55)}…` : cleanDesc;

    if (layoutType === "cover" || pageNum === 1) {
      return {
        id: `custom-p-${pageNum}`,
        pageNumber: pageNum,
        roleLabel: safeRoleLabel,
        shortLabel: safeShortLabel === `P${pageNum}` ? "Cover" : safeShortLabel,
        layoutType: "cover",
        sourcePageId: role.sourcePageId,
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
        sourcePageId: role.sourcePageId,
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
        sourcePageId: role.sourcePageId,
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
          ctaLabel: `Shared via SlideCraft • ${authorHandle}`,
        },
      };
    }

    return {
      id: `custom-p-${pageNum}`,
      pageNumber: pageNum,
      roleLabel: safeRoleLabel,
      shortLabel: safeShortLabel,
      layoutType: "agenda",
      sourcePageId: role.sourcePageId,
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

export function buildTemplateFromInput(
  input: CreateTemplateInput,
  createdAtIso: string
): Template {
  const id = `tpl-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const visualStyle = themeToVisualStyle(input.theme);

  const authorName = input.authorOverride?.name?.trim() || DEFAULT_MOCK_COMMUNITY_USER.name;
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
    input.theme,
    input.pageRoles,
    author.handle,
    author.name
  );

  return {
    id,
    title: input.title.trim(),
    description: input.description.trim(),
    author,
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
    createdAt: createdAtIso,
    tags: [...input.categories, input.theme, "コミュニティ投稿"],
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
