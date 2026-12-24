import { NextRequest, NextResponse } from "next/server";
import { getServerGoogleAccessToken } from "@/lib/auth";
import {
  analyzePresentationStructure,
  fetchGooglePresentation,
  fetchSlideThumbnailUrl,
  GoogleApiHttpError,
} from "@/lib/googleApis";
import { validateExplicitGoogleSlidesUrl } from "@/lib/urlParser";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { url?: string };
    const validation = validateExplicitGoogleSlidesUrl(body.url ?? "");

    if (
      !validation.valid ||
      !validation.presentationId ||
      !validation.normalizedUrl ||
      !validation.previewUrl
    ) {
      return NextResponse.json(
        { valid: false, error: validation.error },
        { status: 400 }
      );
    }

    const tokenInfo = await getServerGoogleAccessToken(req);
    if (!tokenInfo.accessToken) {
      return NextResponse.json(
        {
          valid: false,
          code: "AUTH_REQUIRED",
          error:
            "Google Slides API で実スライドを解析するには、右上の「Google でログイン」から認証してください。",
        },
        { status: 401 }
      );
    }

    const presentation = await fetchGooglePresentation(
      validation.presentationId,
      tokenInfo.accessToken
    );

    const slides = (presentation.slides ?? []).slice(0, 6);
    const thumbnailEntries = await Promise.all(
      slides.map(async (slide) => {
        const thumb = await fetchSlideThumbnailUrl(
          validation.presentationId!,
          slide.objectId,
          tokenInfo.accessToken!
        );
        return [slide.objectId, thumb] as const;
      })
    );

    const thumbnails = Object.fromEntries(thumbnailEntries);
    const result = analyzePresentationStructure(
      presentation,
      validation.normalizedUrl,
      validation.previewUrl,
      thumbnails
    );

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GoogleApiHttpError) {
      if (err.status === 401) {
        return NextResponse.json(
          {
            valid: false,
            code: "AUTH_REQUIRED",
            error:
              "Google のアクセストークンが期限切れです。再ログインしてからお試しください。",
          },
          { status: 401 }
        );
      }
      if (err.status === 403) {
        return NextResponse.json(
          {
            valid: false,
            error:
              "この Google Slides にアクセスする権限がありません。「リンクを知っている全員が閲覧可」に設定されているか確認してください。",
          },
          { status: 403 }
        );
      }
      if (err.status === 404) {
        return NextResponse.json(
          {
            valid: false,
            error:
              "指定された Presentation ID の Google Slides が見つかりませんでした。URL を確認してください。",
          },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      {
        valid: false,
        error:
          err instanceof Error
            ? err.message
            : "Google Slides の解析中に予期しないエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
