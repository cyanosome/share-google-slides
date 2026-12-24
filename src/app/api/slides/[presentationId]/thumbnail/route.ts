import { NextRequest, NextResponse } from "next/server";
import { getServerGoogleAccessToken } from "@/lib/auth";
import {
  fetchSlideThumbnailImage,
  GoogleApiHttpError,
} from "@/lib/googleApis";
import { extractPresentationId } from "@/lib/urlParser";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ presentationId: string }> }
) {
  const { presentationId: rawId } = await context.params;
  const parsed = extractPresentationId(rawId);
  const presentationId = parsed.id ?? rawId.trim();
  const pageId = req.nextUrl.searchParams.get("pageId")?.trim() || null;

  if (!presentationId || !/^[a-zA-Z0-9-_]{6,128}$/.test(presentationId)) {
    return NextResponse.json(
      { error: "無効な Presentation ID です。" },
      { status: 400 }
    );
  }

  try {
    const tokenInfo = await getServerGoogleAccessToken(req).catch(() => ({
      accessToken: null,
      email: null,
    }));

    const image = await fetchSlideThumbnailImage({
      presentationId,
      pageObjectId: pageId,
      accessToken: tokenInfo.accessToken,
    });

    return new NextResponse(image.bytes, {
      status: 200,
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600",
        "X-Thumbnail-Source": image.source,
      },
    });
  } catch (err) {
    const status = err instanceof GoogleApiHttpError ? err.status : 502;
    const message =
      err instanceof Error
        ? err.message
        : "Google Slides サムネイル画像の取得に失敗しました。";

    console.error(
      `[GET /api/slides/${presentationId}/thumbnail] pageId=${pageId ?? "none"} status=${status} error=${message}`
    );

    return NextResponse.json(
      {
        error:
          "Google Slides の実画像を取得できませんでした。共有設定（「リンクを知っている全員が閲覧可」）またはログイン状態を確認してください。",
        detail: message,
      },
      { status }
    );
  }
}
