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
  const followerId = await resolveTargetId(supabase, username);
  if (!followerId) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (followerId === user.id) return NextResponse.json({ error: "Invalid follower." }, { status: 400 });

  const { error } = await supabase
    .from("user_follows")
    .delete()
    .eq("follower_id", followerId)
    .eq("following_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
