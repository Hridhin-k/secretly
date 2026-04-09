import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { buildFeedSnapshot } from "@/src/server/data/feed-builder";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function GET(_req: Request, ctx: { params: Promise<{ username: string }> }) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { username } = await ctx.params;
  const handle = decodeURIComponent(username).trim().toLowerCase();
  if (!handle) return NextResponse.json({ error: "Username is required." }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user: viewer },
  } = await supabase.auth.getUser();

  const { data: profile, error: pErr } = await supabase
    .from("profiles")
    .select("id, username, avatar_url, level_label, created_at")
    .ilike("username", handle)
    .maybeSingle();
  if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });
  if (!profile) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const targetId = profile.id as string;
  const viewerId = viewer?.id;

  let isFollowing = false;
  let isBlockedByMe = false;
  let isBlockingMe = false;
  if (viewerId) {
    const [{ data: f }, { data: b1 }, { data: b2 }] = await Promise.all([
      supabase
        .from("user_follows")
        .select("follower_id")
        .eq("follower_id", viewerId)
        .eq("following_id", targetId)
        .maybeSingle(),
      supabase
        .from("user_blocks")
        .select("blocker_id")
        .eq("blocker_id", viewerId)
        .eq("blocked_id", targetId)
        .maybeSingle(),
      supabase
        .from("user_blocks")
        .select("blocker_id")
        .eq("blocker_id", targetId)
        .eq("blocked_id", viewerId)
        .maybeSingle(),
    ]);
    isFollowing = Boolean(f);
    isBlockedByMe = Boolean(b1);
    isBlockingMe = Boolean(b2);
  }

  const [{ count: followersCount }, { count: followingCount }] = await Promise.all([
    supabase.from("user_follows").select("*", { count: "exact", head: true }).eq("following_id", targetId),
    supabase.from("user_follows").select("*", { count: "exact", head: true }).eq("follower_id", targetId),
  ]);

  const snap = await buildFeedSnapshot(supabase, targetId, { feedOffset: 0, feedLimit: 120 });
  if ("error" in snap) return NextResponse.json({ error: snap.error }, { status: 500 });

  const confessions = [...(snap.myConfessions ?? [])].filter(
    (c) => viewerId === targetId || !c.isPrivate,
  );

  let followers: Array<{ id: string; username: string; avatarUrl: string | null }> = [];
  if (viewerId && viewerId === targetId) {
    const { data } = await supabase
      .from("user_follows")
      .select("follower_id")
      .eq("following_id", targetId)
      .order("created_at", { ascending: false })
      .limit(30);
    const followerIds = ((data ?? []) as { follower_id: string }[]).map((r) => r.follower_id);
    if (followerIds.length > 0) {
      const { data: pRows } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .in("id", followerIds);
      const byId = new Map(
        (((pRows ?? []) as Array<{ id: string; username: string; avatar_url: string | null }>)).map((r) => [r.id, r]),
      );
      followers = followerIds
        .map((id) => byId.get(id))
        .filter((r): r is { id: string; username: string; avatar_url: string | null } => Boolean(r && r.username))
        .map((r) => ({ id: r.id, username: r.username, avatarUrl: r.avatar_url }));
    }
  }

  return NextResponse.json({
    profile: {
      id: targetId,
      username: profile.username,
      avatarUrl: profile.avatar_url,
      levelLabel: profile.level_label ?? "Lvl 1 Whisperer",
      createdAt: profile.created_at,
      followersCount: followersCount ?? 0,
      followingCount: followingCount ?? 0,
      isFollowing,
      isBlockedByMe,
      isBlockingMe,
      isSelf: viewerId === targetId,
    },
    confessions,
    followers,
  });
}
