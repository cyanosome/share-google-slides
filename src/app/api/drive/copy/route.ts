import { NextRequest, NextResponse } from "next/server";
import { getServerGoogleAccessToken } from "@/lib/auth";
import { copyGoogleDriveFile, GoogleApiHttpError } from "@/lib/googleApis";
import { extractPresentationId } from "@/lib/urlParser";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      presentationId?: string;
      googleSlidesUrl?: string;
      title?: string;
    };

    const rawTarget = body.presentationId?.trim() || body.googleSlidesUrl?.trim() || "";
    const parsed = extractPresentationId(rawTarget);
    if (!parsed.id) {
      return NextResponse.json(
        { error: "有効な Presentation ID が指定されていません。" },
        { status: 400 }
      );
    }

    const tokenInfo = await getServerGoogleAccessToken(req);
    if (!tokenInfo.accessToken) {
      return NextResponse.json(
        {
          code: "AUTH_REQUIRED",
          error:
            "自分の Google Drive へ直接複製するには、右上の「Google でログイン」から認証してください。",
        },
        { status: 401 }
      );
    }

    const copied = await copyGoogleDriveFile(
      parsed.id,
      tokenInfo.accessToken,
      body.title
    );

    return NextResponse.json(copied);
  } catch (err) {
    if (err instanceof GoogleApiHttpError) {
      if (err.status === 401) {
        return NextResponse.json(
          {
            code: "AUTH_REQUIRED",
            error: "認証が期限切れです。Google に再ログインしてください。",
          },
          { status: 401 }
        );
      }
      if (err.status === 403) {
        return NextResponse.json(
          {
            error:
              "元テンプレートの閲覧権限がないか、Google Drive の書き込みスコープが許可されていません。",
          },
          { status: 403 }
        );
      }
      if (err.status === 404) {
        return NextResponse.json(
          {
            error:
              "複製元の Google Slides ファイルが見つかりません（デモ用 URL の場合は通常の /template/preview をお試しください）。",
          },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Google Drive への複製中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
