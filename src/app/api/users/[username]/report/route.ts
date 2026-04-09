import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { checkRateLimit, clientKey } from "@/src/lib/rate-limit";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

async function resolveTargetId(supabase: Awaited<ReturnType<typeof createClient>>, username: string) {
  const handle = decodeURIComponent(username).trim().toLowerCase();
  if (!handle) return null;
  const { data } = await supabase.from("profiles").select("id").ilike("username", handle).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ username: string }> }) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(clientKey("report:user", user.id, ip), 12, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many reports. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec ?? 60) } },
    );
  }

  const { username } = await ctx.params;
  const targetId = await resolveTargetId(supabase, username);
  if (!targetId) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (targetId === user.id) return NextResponse.json({ error: "Cannot report yourself." }, { status: 400 });

  let body: { reason?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const reason = (body.reason ?? "").trim() || "inappropriate behavior";

  const { error } = await supabase
    .from("user_reports")
    .insert({ reporter_id: user.id, target_user_id: targetId, reason });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
