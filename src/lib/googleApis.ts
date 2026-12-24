import {
  buildStructuredBasePrompt,
  DEFAULT_PROMPT_BUILDER_OPTIONS,
} from "@/lib/promptBuilder";
import {
  DriveCopyResult,
  SlideLayoutType,
  SuggestedSlidePage,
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
    case "custom":
      return "Custom";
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
  const suffix = detectedTitle ? ` (${detectedTitle.slice(0, 22)})` : "";

  switch (layout) {
    case "cover":
      return `P${pageNumber}: 表紙 / Title${suffix}`;
    case "comparison":
      return `P${pageNumber}: 比較・対比${suffix}`;
    case "metrics":
      return `P${pageNumber}: KPI・数値${suffix}`;
    case "diagram":
      return `P${pageNumber}: 構成図・フロー${suffix}`;
    case "summary":
      return `P${pageNumber}: まとめ / Next Steps${suffix}`;
    case "agenda":
    default:
      return `P${pageNumber}: 本文 / アジェンダ${suffix}`;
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

/**
 * Fetches raw slide thumbnail image bytes from Google Slides API (when authenticated)
 * or from the public Google Slides PNG export endpoint (for anyoneWithLink presentations).
 */
export async function fetchSlideThumbnailImage(params: {
  presentationId: string;
  pageObjectId?: string | null;
  accessToken?: string | null;
}): Promise<{ bytes: ArrayBuffer; contentType: string; source: "slides-api" | "public-export" }> {
  const { presentationId, pageObjectId, accessToken } = params;

  if (accessToken && pageObjectId) {
    const contentUrl = await fetchSlideThumbnailUrl(
      presentationId,
      pageObjectId,
      accessToken
    );
    if (contentUrl) {
      const imgRes = await fetch(contentUrl, { cache: "no-store" });
      if (imgRes.ok) {
        return {
          bytes: await imgRes.arrayBuffer(),
          contentType: imgRes.headers.get("content-type") || "image/png",
          source: "slides-api",
        };
      }
      console.error(
        `[Thumbnail] Failed to download signed contentUrl for ${presentationId}/${pageObjectId}: HTTP ${imgRes.status}`
      );
    }
  }

  const exportUrl = new URL(
    `https://docs.google.com/presentation/d/${encodeURIComponent(presentationId)}/export/png`
  );
  if (pageObjectId) {
    exportUrl.searchParams.set("pageid", pageObjectId);
  }

  const exportRes = await fetch(exportUrl.toString(), {
    cache: "no-store",
    redirect: "follow",
  });

  if (!exportRes.ok) {
    const snippet = (await exportRes.text().catch(() => "")).slice(0, 180);
    throw new GoogleApiHttpError(
      exportRes.status,
      `Google Slides PNG export failed (${exportRes.status}) for ${presentationId}/${pageObjectId ?? "cover"}: ${snippet}`
    );
  }

  const contentType = exportRes.headers.get("content-type") || "";
  if (!contentType.startsWith("image/")) {
    throw new GoogleApiHttpError(
      403,
      `Google Slides PNG export returned non-image (${contentType || "unknown"}); the deck may require sign-in or link-sharing permission.`
    );
  }

  return {
    bytes: await exportRes.arrayBuffer(),
    contentType,
    source: "public-export",
  };
}

export async function copyGoogleDriveFile(
  presentationId: string,
  accessToken: string,
  title?: string
): Promise<DriveCopyResult> {
  const copyName = title?.trim()
    ? `${title.trim()} (Share-Slides Copy)`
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

  let slidesWithText = 0;
  let totalTextElements = 0;

  const suggestedPages: SuggestedSlidePage[] = slides.map((slide, idx) => {
    const pageNumber = idx + 1;
    const elements = slide.pageElements ?? [];
    const textElements = elements.filter(
      (el) => Boolean(el.shape?.text) || Boolean(el.table)
    );
    totalTextElements += textElements.length;
    if (textElements.length > 0) {
      slidesWithText += 1;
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
      detectedElementsCount: textElements.length,
    };
  });

  const checks: UrlCheckDetail[] = [
    {
      label: "編集可能テキスト要素の検出",
      status: slidesWithText > 0 ? "passed" : "warning",
      detail: `${slidesWithText}/${totalPages} スライドでテキスト/表要素（計 ${totalTextElements} 要素）を確認`,
    },
    {
      label: "スライドページ構成の自動マッピング",
      status: totalPages > 0 ? "passed" : "warning",
      detail: `${totalPages} ページのスライド ID と初期役割を抽出`,
    },
    {
      label: "Google Slides API 接続 & 権限チェック",
      status: "passed",
      detail: `「${presentation.title ?? presentation.presentationId}」の読み取り成功`,
    },
  ];

  const suggestedPrompt = buildStructuredBasePrompt({
    title: presentation.title,
    pages: suggestedPages,
    options: DEFAULT_PROMPT_BUILDER_OPTIONS,
  });

  return {
    valid: true,
    presentationId: presentation.presentationId,
    normalizedUrl,
    previewUrl,
    detectedPageCount: totalPages,
    suggestedTitle: presentation.title,
    summaryText: `Google Slides API 解析完了（全 ${totalPages} ページ / テキスト要素 ${totalTextElements} 箇所を検出）`,
    checks,
    suggestedPages,
    suggestedPrompt,
  };
}
