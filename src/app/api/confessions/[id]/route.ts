import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { buildConfessionDetail } from "@/src/server/data/feed-builder";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const detail = await buildConfessionDetail(supabase, user?.id, id);
  if ("error" in detail) {
    return NextResponse.json({ error: detail.error }, { status: detail.status });
  }

  return NextResponse.json(detail);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: row } = await supabase.from("confessions").select("author_id").eq("id", id).maybeSingle();
  if (!row) {
    return NextResponse.json({ error: "Confession not found." }, { status: 404 });
  }
  if ((row as { author_id: string }).author_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase.from("confessions").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
