import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { checkRateLimit, clientKey } from "@/src/lib/rate-limit";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id: confessionId } = await ctx.params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(clientKey("poll", user.id, ip), 60, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many votes. Slow down." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec ?? 60) } },
    );
  }

  let body: { vote?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const vote = body.vote;
  if (vote !== "yes" && vote !== "no") {
    return NextResponse.json({ error: "Invalid vote" }, { status: 400 });
  }

  const { data: confession, error: cErr } = await supabase
    .from("confessions")
    .select("poll_question, poll_yes, poll_no")
    .eq("id", confessionId)
    .maybeSingle();

  if (cErr || !confession?.poll_question) {
    return NextResponse.json({ error: "No poll on this confession." }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("poll_votes")
    .select("vote")
    .eq("confession_id", confessionId)
    .eq("user_id", user.id)
    .maybeSingle();

  let yes = confession.poll_yes as number;
  let no = confession.poll_no as number;
  const prev = existing?.vote as string | undefined;

  if (prev === vote) {
    return NextResponse.json({ ok: true, poll: { yes, no } });
  }

  if (prev === "yes") yes = Math.max(0, yes - 1);
  if (prev === "no") no = Math.max(0, no - 1);
  if (vote === "yes") yes += 1;
  if (vote === "no") no += 1;

  const { error: uErr } = await supabase.from("confessions").update({ poll_yes: yes, poll_no: no }).eq("id", confessionId);

  if (uErr) {
    return NextResponse.json({ error: uErr.message }, { status: 500 });
  }

  const { error: pErr } = await supabase.from("poll_votes").upsert(
    { confession_id: confessionId, user_id: user.id, vote },
    { onConflict: "confession_id,user_id" },
  );

  if (pErr) {
    return NextResponse.json({ error: pErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, poll: { yes, no } });
}
