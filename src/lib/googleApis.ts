import {
  DriveCopyResult,
  SlideLayoutType,
  UrlAnalysisResult,
  UrlCheckDetail,
} from "@/types/template";

export interface GoogleSlidesElement {
  objectId?: string;
  shape?: {
    shapeType?: string;
    placeholder?: {
      type?: string;
      index?: number;
    };
    text?: {
      textElements?: {
        textRun?: { content?: string };
      }[];
    };
  };
  table?: {
    rows?: number;
    columns?: number;
  };
  image?: Record<string, unknown>;
}

export interface GoogleSlidesPage {
  objectId: string;
  pageElements?: GoogleSlidesElement[];
  slideProperties?: {
    layoutObjectId?: string;
  };
}

export interface GooglePresentationResponse {
  presentationId: string;
  title?: string;
  slides?: GoogleSlidesPage[];
}

export class GoogleApiHttpError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "GoogleApiHttpError";
    this.status = status;
    this.code = code;
  }
}

function extractTextFromElement(el: GoogleSlidesElement): string {
  const parts =
    el.shape?.text?.textElements
      ?.map((te) => te.textRun?.content ?? "")
      .join("") ?? "";
  return parts.replace(/\s+/g, " ").trim();
}

function inferSlideLayoutType(
  page: GoogleSlidesPage,
  pageIndex: number,
  totalPages: number
): SlideLayoutType {
  if (pageIndex === 0) return "cover";

  const elements = page.pageElements ?? [];
  const placeholderTypes = new Set(
    elements
      .map((el) => el.shape?.placeholder?.type)
      .filter((t): t is string => Boolean(t))
  );
  const hasTable = elements.some((el) => Boolean(el.table));
  const bodyCount = elements.filter(
    (el) => el.shape?.placeholder?.type === "BODY"
  ).length;
  const textBoxes = elements.filter((el) => Boolean(el.shape?.text)).length;

  if (pageIndex === totalPages - 1) return "summary";
  if (hasTable || bodyCount >= 4) return "metrics";
  if (bodyCount === 2) return "comparison";
  if (placeholderTypes.has("TITLE") && textBoxes >= 6) return "diagram";
  return "agenda";
}

function shortLabelForLayout(layout: SlideLayoutType, pageNumber: number): string {
  switch (layout) {
    case "cover":
      return "Cover";
    case "comparison":
      return "Compare";
    case "metrics":
      return "Metrics";
    case "diagram":
      return "Diagram";
    case "summary":
      return "Summary";
    case "code":
      return "Code";
    case "timeline":
      return "Timeline";
    case "agenda":
    default:
      return pageNumber === 2 ? "Agenda" : `P${pageNumber}`;
  }
}

function roleDescriptionForLayout(
  layout: SlideLayoutType,
  pageNumber: number,
  detectedTitle?: string
): string {
  const suffix = detectedTitle
    ? ` (${detectedTitle.slice(0, 22)})`
    : "";

  switch (layout) {
    case "cover":
      return `P${pageNumber}: Cover / Title${suffix}`;
    case "comparison":
      return `P${pageNumber}: Two-Column Comparison${suffix}`;
    case "metrics":
      return `P${pageNumber}: Key Metrics / Grid${suffix}`;
    case "diagram":
      return `P${pageNumber}: Diagram / Flow${suffix}`;
    case "summary":
      return `P${pageNumber}: Summary & Next Steps${suffix}`;
    case "agenda":
    default:
      return `P${pageNumber}: Content / Outline${suffix}`;
  }
}

export async function fetchGooglePresentation(
  presentationId: string,
  accessToken: string
): Promise<GooglePresentationResponse> {
  const res = await fetch(
    `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(presentationId)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const bodyText = await res.text();
    throw new GoogleApiHttpError(
      res.status,
      `Google Slides API error (${res.status}): ${bodyText.slice(0, 250)}`
    );
  }

  return (await res.json()) as GooglePresentationResponse;
}

export async function fetchSlideThumbnailUrl(
  presentationId: string,
  pageObjectId: string,
  accessToken: string
): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(presentationId)}/pages/${encodeURIComponent(pageObjectId)}/thumbnail?thumbnailProperties.thumbnailSize=MEDIUM`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return undefined;
    const data = (await res.json()) as { contentUrl?: string };
    return data.contentUrl;
  } catch {
    return undefined;
  }
}

export async function copyGoogleDriveFile(
  presentationId: string,
  accessToken: string,
  title?: string
): Promise<DriveCopyResult> {
  const copyName = title?.trim()
    ? `${title.trim()} (SlideCraft Copy)`
    : undefined;

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(presentationId)}/copy?fields=id,name`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(copyName ? { name: copyName } : {}),
    }
  );

  if (!res.ok) {
    const bodyText = await res.text();
    throw new GoogleApiHttpError(
      res.status,
      `Google Drive API copy error (${res.status}): ${bodyText.slice(0, 250)}`
    );
  }

  const data = (await res.json()) as { id: string; name?: string };
  return {
    presentationId: data.id,
    title: data.name ?? copyName ?? "Copied Presentation",
    googleSlidesUrl: `https://docs.google.com/presentation/d/${data.id}/edit`,
  };
}

export function analyzePresentationStructure(
  presentation: GooglePresentationResponse,
  normalizedUrl: string,
  previewUrl: string,
  thumbnails: Record<string, string | undefined> = {}
): UrlAnalysisResult {
  const slides = presentation.slides ?? [];
  const totalPages = slides.length;

  let slidesWithPlaceholders = 0;
  let totalPlaceholders = 0;
  let totalElements = 0;

  const suggestedPages = slides.map((slide, idx) => {
    const pageNumber = idx + 1;
    const elements = slide.pageElements ?? [];
    totalElements += elements.length;

    const placeholders = elements.filter((el) =>
      Boolean(el.shape?.placeholder?.type)
    );
    totalPlaceholders += placeholders.length;
    if (placeholders.length > 0 || elements.some((el) => Boolean(el.shape?.text))) {
      slidesWithPlaceholders += 1;
    }

    const titleEl =
      elements.find((el) =>
        ["TITLE", "CENTERED_TITLE"].includes(el.shape?.placeholder?.type ?? "")
      ) ?? elements.find((el) => extractTextFromElement(el).length > 0);

    const detectedTitle = titleEl ? extractTextFromElement(titleEl) : undefined;
    const layoutType = inferSlideLayoutType(slide, idx, totalPages);

    return {
      pageNumber,
      roleLabel: roleDescriptionForLayout(layoutType, pageNumber, detectedTitle),
      shortLabel: shortLabelForLayout(layoutType, pageNumber),
      layoutType,
      sourcePageId: slide.objectId,
      thumbnailUrl: thumbnails[slide.objectId],
      detectedTitle,
    };
  });

  const placeholderRatio =
    totalPages > 0 ? slidesWithPlaceholders / totalPages : 0;
  const baseScore = totalPages > 0 ? 78 : 50;
  const bonus = Math.round(placeholderRatio * 18) + (totalPages >= 3 ? 3 : 0);
  const score = Math.min(99, Math.max(60, baseScore + bonus));

  const checks: UrlCheckDetail[] = [
    {
      label:
        totalPlaceholders > 0
          ? "タイトル・本文プレースホルダー検出"
          : "テキストボックス要素を検出",
      status: slidesWithPlaceholders === totalPages ? "passed" : "warning",
      detail: `${slidesWithPlaceholders}/${totalPages} スライドでテキスト編集可能要素（計 ${totalElements} 要素）を確認`,
    },
    {
      label: "スライドページ構成の自動マッピング",
      status: totalPages > 0 ? "passed" : "warning",
      detail: `${totalPages} ページのレイアウト役割（Cover / Outline / Summary 等）を抽出`,
    },
    {
      label: "Google Slides API 接続 & 権限チェック",
      status: "passed",
      detail: `プレゼンテーション「${presentation.title ?? presentation.presentationId}」の読み取り成功`,
    },
  ];

  const pageGuideLines = suggestedPages
    .slice(0, 8)
    .map(
      (p) =>
        `- ${p.roleLabel} [${p.layoutType}]: 既存プレースホルダーのテキストのみ置換（レイアウト維持）`
    )
    .join("\n");

  const suggestedPrompt = [
    `Google Slides「${presentation.title ?? "テンプレート"}」(${totalPages}ページ) の既存テキスト要素のみを書き換えてください。`,
    `- 新規テキストボックスの作成・座標移動・フォントサイズ変更は禁止`,
    pageGuideLines,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    valid: true,
    presentationId: presentation.presentationId,
    normalizedUrl,
    previewUrl,
    score,
    detectedPageCount: totalPages,
    suggestedTitle: presentation.title,
    summaryText: `Antigravity Ready スコア: ${score}/100（Slides API で ${totalPages} ページ検出）`,
    checks,
    suggestedPages,
    suggestedPrompt,
  };
}
