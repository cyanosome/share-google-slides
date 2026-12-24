import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  incrementSupabaseTemplateCopy,
  SupabaseNotConfiguredError,
  SupabaseSchemaMissingError,
} from "@/lib/supabaseServer";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await auth();
    const anonId = req.cookies.get("sc_visitor_id")?.value;
    const userKey = session?.user?.email
      ? `user:${session.user.email}`
      : anonId
      ? `anon:${anonId}`
      : null;

    const templates = await incrementSupabaseTemplateCopy(id, userKey);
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
            : "使用回数の更新に失敗しました。",
      },
      { status: 500 }
    );
  }
}
