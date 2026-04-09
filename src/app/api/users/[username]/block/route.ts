import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

async function resolveTargetId(supabase: Awaited<ReturnType<typeof createClient>>, username: string) {
  const handle = decodeURIComponent(username).trim().toLowerCase();
  if (!handle) return null;
  const { data } = await supabase.from("profiles").select("id").ilike("username", handle).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

export async function POST(_req: Request, ctx: { params: Promise<{ username: string }> }) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { username } = await ctx.params;
  const targetId = await resolveTargetId(supabase, username);
  if (!targetId) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (targetId === user.id) return NextResponse.json({ error: "Cannot block yourself." }, { status: 400 });

  const [{ error: blockErr }, { error: unfollowErr }, { error: removeReverseErr }] = await Promise.all([
    supabase.from("user_blocks").upsert(
      { blocker_id: user.id, blocked_id: targetId },
      { onConflict: "blocker_id,blocked_id" },
    ),
    supabase.from("user_follows").delete().eq("follower_id", user.id).eq("following_id", targetId),
    supabase.from("user_follows").delete().eq("follower_id", targetId).eq("following_id", user.id),
  ]);
  if (blockErr || unfollowErr || removeReverseErr) {
    return NextResponse.json({ error: blockErr?.message ?? unfollowErr?.message ?? removeReverseErr?.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ username: string }> }) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { username } = await ctx.params;
  const targetId = await resolveTargetId(supabase, username);
  if (!targetId) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const { error } = await supabase
    .from("user_blocks")
    .delete()
    .eq("blocker_id", user.id)
    .eq("blocked_id", targetId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
