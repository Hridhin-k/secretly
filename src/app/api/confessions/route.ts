import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  containsToxicContent,
  detectMood,
  extractHashtags,
  isSensitiveContent,
} from "@/src/lib/moderation";
import { checkRateLimit, clientKey } from "@/src/lib/rate-limit";
import { isAllowedMediaUrl } from "@/src/lib/url-allowlist";

/**
 * POST /api/confessions — create a confession (session cookie / Bearer via Supabase SSR).
 *
 * Body (JSON):
 * - content (string, required)
 * - atmosphere?: "midnight" | "neon" | "sunset" | "void" | "aurora"
 * - category?: string (default "Love")
 * - city?, image?, voiceNoteUrl?, disappearing24h?, pollQuestion?
 * Author label is always `profiles.username` (generated at signup), not client-supplied.
 *
 * 201: { ok: true, confession: { ... } }
 * 4xx/5xx: { error: string }
 */
function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

const ATMOSPHERES = new Set(["midnight", "neon", "sunset", "void", "aurora"]);

export async function POST(req: NextRequest) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(clientKey("confession:create", user.id, ip), 12, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many posts. Try again soon." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec ?? 60) } },
    );
  }

  let body: {
    content?: string;
    atmosphere?: string;
    category?: string;
    city?: string;
    image?: string;
    voiceNoteUrl?: string;
    disappearing24h?: boolean;
    pollQuestion?: string;
    vaultOnly?: boolean;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const content = (body.content ?? "").trim();
  if (!content) {
    return NextResponse.json({ error: "Confession content is required." }, { status: 400 });
  }

  const atmosphere = body.atmosphere ?? "midnight";
  if (!ATMOSPHERES.has(atmosphere)) {
    return NextResponse.json({ error: "Invalid atmosphere." }, { status: 400 });
  }

  const { data: profile, error: pErr } = await supabase
    .from("profiles")
    .select("toxic_strikes, shadow_banned, last_post_at, avatar_url, username")
    .eq("id", user.id)
    .maybeSingle();

  if (pErr || !profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 400 });
  }

  const anonName =
    typeof profile.username === "string" && profile.username.trim().length > 0
      ? profile.username.trim()
      : "Anonymous";

  const lastPost = profile.last_post_at as string | null;
  if (lastPost && Date.now() - new Date(lastPost).getTime() < 60_000) {
    return NextResponse.json({ error: "Rate limit: you can post once per minute." }, { status: 429 });
  }

  const toxic = containsToxicContent(content);
  const strikes = (profile.toxic_strikes as number) ?? 0;
  const shadowBannedProfile = Boolean(profile.shadow_banned);

  let confessionShadowBanned = shadowBannedProfile;

  if (toxic) {
    if (!shadowBannedProfile) {
      const nextStrikes = strikes + 1;
      await supabase.from("profiles").update({ toxic_strikes: nextStrikes }).eq("id", user.id);
      if (nextStrikes < 3) {
        return NextResponse.json(
          { error: "Blocked by auto moderation: abusive language detected." },
          { status: 400 },
        );
      }
      await supabase.from("profiles").update({ shadow_banned: true }).eq("id", user.id);
    }
    confessionShadowBanned = true;
  }
  const sensitive = isSensitiveContent(content);
  const category = (body.category ?? "Love").trim();
  const tags = Array.from(
    new Set([...extractHashtags(content), `#${category.toLowerCase().replace(/\s+/g, "")}`]),
  );
  const mood = detectMood(content);

  const expiresAt =
    body.disappearing24h ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;

  const pollQ = body.pollQuestion?.trim() || null;
  const isPrivate = Boolean(body.vaultOnly);

  if (!isAllowedMediaUrl(body.image) || !isAllowedMediaUrl(body.voiceNoteUrl)) {
    return NextResponse.json(
      { error: "Image or voice URL must be https and use an allowed host (e.g. your Supabase storage)." },
      { status: 400 },
    );
  }

  const { data: inserted, error: iErr } = await supabase
    .from("confessions")
    .insert({
      author_id: user.id,
      anon_name: anonName,
      content,
      atmosphere,
      category,
      mood,
      location_city: body.city?.trim() || null,
      image_url: body.image?.trim() || null,
      voice_url: body.voiceNoteUrl?.trim() || null,
      expires_at: expiresAt,
      sensitive,
      shadow_banned: confessionShadowBanned,
      tags,
      poll_question: pollQ,
      is_private: isPrivate,
    })
    .select(
      "id, author_id, anon_name, content, atmosphere, category, mood, tags, poll_question, poll_yes, poll_no, shares_count, comment_count, created_at, expires_at, image_url, voice_url, sensitive, shadow_banned, is_private, is_viral, location_city",
    )
    .single();

  if (iErr || !inserted) {
    return NextResponse.json({ error: iErr?.message ?? "Insert failed" }, { status: 500 });
  }

  await supabase.from("profiles").update({ last_post_at: new Date().toISOString() }).eq("id", user.id);

  const row = inserted as Record<string, unknown>;

  return NextResponse.json(
    {
      ok: true,
      id: row.id,
      confession: {
        id: row.id,
        authorId: row.author_id,
        authorName: row.anon_name,
        content: row.content,
        atmosphere: row.atmosphere,
        category: row.category,
        mood: row.mood,
        tags: row.tags,
        poll: row.poll_question
          ? { question: row.poll_question, yes: row.poll_yes, no: row.poll_no }
          : null,
        shares: row.shares_count,
        comments: row.comment_count,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        image: row.image_url,
        voiceNoteUrl: row.voice_url,
        sensitive: row.sensitive,
        shadowBanned: row.shadow_banned,
        isPrivate: row.is_private,
        isViral: row.is_viral,
        locationCity: row.location_city,
      },
    },
    { status: 201 },
  );
}
