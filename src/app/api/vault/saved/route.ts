import { NextRequest, NextResponse } from "next/server";
import type { PostgrestSingleResponse } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import { verifyVaultToken } from "@/src/lib/vault-passcode";
import type { Confession } from "@/src/types";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

type Row = {
  created_at: string;
  confessions: {
    id: string;
    author_id: string;
    anon_name: string;
    content: string;
    atmosphere: Confession["atmosphere"];
    category: string;
    mood: string;
    location_city: string | null;
    image_url: string | null;
    voice_url: string | null;
    expires_at: string | null;
    sensitive: boolean;
    shadow_banned: boolean;
    is_private: boolean;
    tags: string[] | null;
    poll_question: string | null;
    poll_yes: number;
    poll_no: number;
    shares_count: number;
    comment_count: number;
    created_at: string;
    confession_reactions: { reaction: "like" | "funny" | "relatable" | "controversial" }[] | null;
  } | null;
};

function toConfession(r: NonNullable<Row["confessions"]>): Confession {
  const counts = { like: 0, funny: 0, relatable: 0, controversial: 0 };
  for (const item of r.confession_reactions ?? []) counts[item.reaction] += 1;
  return {
    id: r.id,
    authorId: r.author_id,
    authorName: r.anon_name,
    authorAvatar: "",
    content: r.content,
    timestamp: "just now",
    likes: counts.like,
    comments: r.comment_count ?? 0,
    shares: r.shares_count ?? 0,
    atmosphere: r.atmosphere,
    tags: r.tags ?? [],
    category: (r.category as Confession["category"]) ?? "Love",
    mood: (r.mood as Confession["mood"]) ?? "neutral",
    locationCity: r.location_city ?? undefined,
    image: r.image_url ?? undefined,
    voiceNoteUrl: r.voice_url ?? undefined,
    expiresAt: r.expires_at ?? undefined,
    sensitive: Boolean(r.sensitive),
    shadowBanned: Boolean(r.shadow_banned),
    isPrivate: Boolean(r.is_private),
    createdAt: r.created_at,
    reactionCounts: counts,
    poll: r.poll_question ? { question: r.poll_question, yes: r.poll_yes ?? 0, no: r.poll_no ?? 0 } : undefined,
  };
}

export async function GET(req: NextRequest) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const token = req.headers.get("x-vault-token");
  const ok = await verifyVaultToken(supabase, user.id, token);
  if (!ok) return NextResponse.json({ error: "Vault is locked." }, { status: 403 });

  const url = new URL(req.url);
  const offset = Math.max(0, Number(url.searchParams.get("offset") ?? "0"));
  const limit = Math.min(30, Math.max(5, Number(url.searchParams.get("limit") ?? "10")));

  const from = offset;
  const to = offset + limit - 1;
  const res = (await supabase
    .from("bookmarks")
    .select(
      "created_at, confessions(id, author_id, anon_name, content, atmosphere, category, mood, location_city, image_url, voice_url, expires_at, sensitive, shadow_banned, is_private, tags, poll_question, poll_yes, poll_no, shares_count, comment_count, created_at, confession_reactions(reaction))",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, to)) as PostgrestSingleResponse<Row[]>;

  if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
  const rows = (res.data ?? []).filter((r) => r.confessions) as Array<Row & { confessions: NonNullable<Row["confessions"]> }>;
  const confessions = rows.map((r) => toConfession(r.confessions));
  return NextResponse.json({
    confessions,
    pagination: {
      nextOffset: offset + confessions.length,
      hasMore: confessions.length === limit,
      pageSize: limit,
    },
  });
}
