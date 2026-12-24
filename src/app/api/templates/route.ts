import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  insertSupabaseTemplate,
  listSupabaseTemplates,
  SupabaseNotConfiguredError,
  SupabaseSchemaMissingError,
} from "@/lib/supabaseServer";
import { buildTemplateFromInput } from "@/lib/templateBuilder";
import { CreateTemplateInput } from "@/types/template";

function getVisitorKey(req: NextRequest, email?: string | null): string | null {
  if (email) return `user:${email}`;
  const anon = req.cookies.get("sc_visitor_id")?.value;
  return anon ? `anon:${anon}` : null;
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const userKey = getVisitorKey(req, session?.user?.email);
    const templates = await listSupabaseTemplates(userKey);
    return NextResponse.json({ templates });
  } catch (err) {
    if (
      err instanceof SupabaseNotConfiguredError ||
      err instanceof SupabaseSchemaMissingError
    ) {
      return NextResponse.json(
        { error: err.message, code: err.name },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "テンプレート一覧の取得に失敗しました。",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        {
          code: "AUTH_REQUIRED",
          error:
            "テンプレートを公開するには Google アカウントでログインしてください。",
        },
        { status: 401 }
      );
    }

    const input = (await req.json()) as CreateTemplateInput;
    if (!input.title?.trim() || !input.presentationId?.trim()) {
      return NextResponse.json(
        { error: "タイトルおよび Presentation ID は必須です。" },
        { status: 400 }
      );
    }

    const emailHandle = `@${session.user.email.split("@")[0]}`;
    const displayName = session.user.name?.trim() || emailHandle;

    const template = buildTemplateFromInput(
      {
        ...input,
        authorOverride: {
          name: displayName,
          handle: emailHandle,
          role: "Google AI Community Member",
          email: session.user.email,
        },
      },
      new Date().toISOString()
    );

    const saved = await insertSupabaseTemplate(template, session.user.email);
    return NextResponse.json({ template: saved }, { status: 201 });
  } catch (err) {
    if (
      err instanceof SupabaseNotConfiguredError ||
      err instanceof SupabaseSchemaMissingError
    ) {
      return NextResponse.json(
        { error: err.message, code: err.name },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "テンプレートの保存に失敗しました。",
      },
      { status: 500 }
    );
  }
}
