import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { checkRateLimit, clientKey } from "@/src/lib/rate-limit";
import { containsToxicContent, isSensitiveContent } from "@/src/lib/moderation";
import { relativeTimeFromIso } from "@/src/server/data/relative-time";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

const DEFAULT_AVATAR = "https://picsum.photos/seed/anon/100/100";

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
  const rl = checkRateLimit(clientKey("comment", user.id, ip), 40, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many comments. Try again soon." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec ?? 60) } },
    );
  }

  let body: { content?: string; parentId?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const content = (body.content ?? "").trim();
  if (!content) {
    return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
  }
  if (containsToxicContent(content)) {
    return NextResponse.json({ error: "Comment blocked by moderation." }, { status: 400 });
  }

  const { data: exists } = await supabase.from("confessions").select("id").eq("id", confessionId).maybeSingle();
  if (!exists) {
    return NextResponse.json({ error: "Confession not found." }, { status: 404 });
  }

  const parentId = body.parentId?.trim() || null;

  const { data: authorProfile } = await supabase
    .from("profiles")
    .select("username, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const anonName =
    typeof authorProfile?.username === "string" && authorProfile.username.trim().length > 0
      ? authorProfile.username.trim()
      : "Anonymous";

  const { data: inserted, error } = await supabase
    .from("comments")
    .insert({
      confession_id: confessionId,
      author_id: user.id,
      parent_id: parentId,
      anon_name: anonName,
      content,
      sensitive: isSensitiveContent(content),
    })
    .select("id, confession_id, author_id, parent_id, anon_name, content, sensitive, shadow_banned, created_at")
    .single();

  if (error || !inserted) {
    return NextResponse.json({ error: error?.message ?? "Insert failed" }, { status: 500 });
  }

  const avatar = (authorProfile?.avatar_url as string | null)?.trim() || DEFAULT_AVATAR;
  const displayName = anonName;

  return NextResponse.json({
    comment: {
      id: inserted.id,
      confessionId: inserted.confession_id,
      authorId: inserted.author_id,
      authorName: displayName,
      authorAvatar: avatar,
      content: inserted.content,
      timestamp: relativeTimeFromIso(inserted.created_at as string),
      likes: 0,
      parentId: inserted.parent_id ?? undefined,
      sensitive: inserted.sensitive,
      shadowBanned: inserted.shadow_banned,
    },
  });
}
