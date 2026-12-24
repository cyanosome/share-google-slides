import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  SupabaseNotConfiguredError,
  SupabaseSchemaMissingError,
  toggleSupabaseTemplateLike,
} from "@/lib/supabaseServer";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await auth();
    let anonId = req.cookies.get("sc_visitor_id")?.value;
    let shouldSetCookie = false;

    if (!session?.user?.email && !anonId) {
      anonId = crypto.randomUUID();
      shouldSetCookie = true;
    }

    const userKey = session?.user?.email
      ? `user:${session.user.email}`
      : `anon:${anonId}`;

    const templates = await toggleSupabaseTemplateLike(id, userKey);
    const res = NextResponse.json({ templates });

    if (shouldSetCookie && anonId) {
      res.cookies.set("sc_visitor_id", anonId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return res;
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
          err instanceof Error ? err.message : "いいねの更新に失敗しました。",
      },
      { status: 500 }
    );
  }
}
