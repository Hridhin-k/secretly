import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Atmosphere,
  Comment,
  Confession,
  ConfessionCategory,
  MoodTag,
  ReactionType,
} from "@/src/types";
import { relativeTimeFromIso } from "./relative-time";

const DEFAULT_AVATAR = "https://picsum.photos/seed/anon/100/100";

const CATEGORIES: ConfessionCategory[] = ["Love", "Work", "Friends", "Dark secrets"];

function asCategory(v: string | null | undefined): ConfessionCategory | undefined {
  if (!v) return undefined;
  return CATEGORIES.includes(v as ConfessionCategory) ? (v as ConfessionCategory) : undefined;
}

function asMood(v: string | null | undefined): MoodTag | undefined {
  if (v === "sad" || v === "angry" || v === "funny" || v === "neutral") return v;
  return undefined;
}

type ConfessionRow = {
  id: string;
  author_id: string;
  anon_name: string;
  content: string;
  atmosphere: string;
  category: string | null;
  mood: string | null;
  location_city: string | null;
  image_url: string | null;
  voice_url: string | null;
  expires_at: string | null;
  sensitive: boolean;
  shadow_banned: boolean;
  is_private: boolean;
  is_viral: boolean;
  tags: string[] | null;
  poll_question: string | null;
  poll_yes: number;
  poll_no: number;
  shares_count: number;
  comment_count: number;
  created_at: string;
};

type CommentRow = {
  id: string;
  confession_id: string;
  author_id: string;
  parent_id: string | null;
  anon_name: string;
  content: string;
  sensitive: boolean;
  shadow_banned: boolean;
  created_at: string;
};

type ProfileRow = {
  id: string;
  avatar_url: string | null;
  username: string | null;
};

type ReactionRow = {
  confession_id: string;
  user_id: string;
  reaction_type: string;
};

type PollVoteRow = {
  confession_id: string;
  vote: string;
};

const emptyReactions = (): Record<ReactionType, number> => ({
  like: 0,
  funny: 0,
  relatable: 0,
  controversial: 0,
});

/** Prefer signup-generated `profiles.username` over legacy `anon_name` on rows. */
function authorLabel(prof: ProfileRow | undefined, anonFallback: string): string {
  const u = prof?.username?.trim();
  return u && u.length > 0 ? u : anonFallback;
}

function mapRowToConfession(
  row: ConfessionRow,
  profileById: Record<string, ProfileRow | undefined>,
  countsByConfession: Record<string, Record<ReactionType, number>>,
): Confession {
  const prof = profileById[row.author_id];
  const avatarFromProfile = prof?.avatar_url?.trim();
  const rc = countsByConfession[row.id] ?? emptyReactions();
  const created = row.created_at;
  return {
    id: row.id,
    content: row.content,
    authorId: row.author_id,
    authorName: authorLabel(prof, row.anon_name),
    authorAvatar: avatarFromProfile && avatarFromProfile.length > 0 ? avatarFromProfile : DEFAULT_AVATAR,
    timestamp: relativeTimeFromIso(created),
    likes: rc.like,
    comments: row.comment_count,
    shares: row.shares_count,
    atmosphere: row.atmosphere as Atmosphere,
    isViral: row.is_viral,
    image: row.image_url ?? undefined,
    tags: row.tags ?? [],
    category: asCategory(row.category),
    mood: asMood(row.mood),
    locationCity: row.location_city ?? undefined,
    expiresAt: row.expires_at ?? undefined,
    voiceNoteUrl: row.voice_url ?? undefined,
    sensitive: row.sensitive,
    shadowBanned: row.shadow_banned,
    isPrivate: row.is_private,
    createdAt: created,
    reactionCounts: rc,
    poll: row.poll_question
      ? { question: row.poll_question, yes: row.poll_yes, no: row.poll_no }
      : undefined,
  };
}

const SELECT_COLS =
  "id, author_id, anon_name, content, atmosphere, category, mood, location_city, image_url, voice_url, expires_at, sensitive, shadow_banned, is_private, is_viral, tags, poll_question, poll_yes, poll_no, shares_count, comment_count, created_at";

export type FeedPagination = {
  nextOffset: number;
  hasMore: boolean;
  pageSize: number;
};

export type FeedSnapshot = {
  /** Other users' confessions (home feed) — excludes the current user. */
  confessions: Confession[];
  /** Current user's confessions (profile / vault). Omitted when loading feed page with offset &gt; 0 (client keeps prior). */
  myConfessions?: Confession[];
  commentsByConfession: Record<string, Comment[]>;
  userReactions: Record<string, ReactionType>;
  pollVotes: Record<string, "yes" | "no">;
  /** Present when paginating the community feed. */
  feedPagination?: FeedPagination;
  followingAuthorIds?: string[];
};

export type BuildFeedOptions = {
  feedOffset?: number;
  feedLimit?: number;
};

const DEFAULT_FEED_LIMIT = 25;
const MAX_FEED_LIMIT = 50;

export async function buildFeedSnapshot(
  supabase: SupabaseClient,
  userId: string,
  options?: BuildFeedOptions,
): Promise<FeedSnapshot | { error: string }> {
  const feedOffset = Math.max(0, options?.feedOffset ?? 0);
  const feedLimit = Math.min(MAX_FEED_LIMIT, Math.max(1, options?.feedLimit ?? DEFAULT_FEED_LIMIT));
  const appendPage = feedOffset > 0;

  const [{ data: followsRows, error: followsErr }, { data: blockedByMeRows, error: blockedByMeErr }, { data: blockedMeRows, error: blockedMeErr }] =
    await Promise.all([
      supabase.from("user_follows").select("following_id").eq("follower_id", userId),
      supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId),
      supabase.from("user_blocks").select("blocker_id").eq("blocked_id", userId),
    ]);

  if (followsErr) return { error: followsErr.message };
  if (blockedByMeErr) return { error: blockedByMeErr.message };
  if (blockedMeErr) return { error: blockedMeErr.message };

  const followingIds = ((followsRows ?? []) as { following_id: string }[])
    .map((r) => r.following_id)
    .filter(Boolean);
  const blockedByMe = ((blockedByMeRows ?? []) as { blocked_id: string }[]).map((r) => r.blocked_id);
  const blockedMe = ((blockedMeRows ?? []) as { blocker_id: string }[]).map((r) => r.blocker_id);
  const blockedSet = new Set<string>([...blockedByMe, ...blockedMe, userId]);
  const effectiveFollowing = followingIds.filter((id) => !blockedSet.has(id));

  // Fetch enough rows, then prioritize on the server:
  // followed authors first, then non-followed by popularity score.
  const followedQuery =
    effectiveFollowing.length > 0
      ? supabase
          .from("confessions")
          .select(SELECT_COLS)
          .in("author_id", effectiveFollowing)
          .eq("is_private", false)
          .order("created_at", { ascending: false })
          .limit(160)
      : Promise.resolve({ data: [] as ConfessionRow[], error: null as null });

  const otherQuery = supabase
    .from("confessions")
    .select(SELECT_COLS)
    .neq("author_id", userId)
    .eq("is_private", false)
    .order("created_at", { ascending: false })
    .limit(320);

  const myQuery = appendPage
    ? Promise.resolve({ data: [] as ConfessionRow[], error: null as null })
    : supabase.from("confessions").select(SELECT_COLS).eq("author_id", userId).order("created_at", { ascending: false }).limit(80);

  const [{ data: followedRows, error: followedErr }, { data: allOthersRows, error: otherErr }, { data: myRows, error: myErr }] =
    await Promise.all([followedQuery, otherQuery, myQuery]);

  if (followedErr) return { error: followedErr.message };
  if (otherErr) return { error: otherErr.message };
  if (myErr) return { error: myErr.message };

  const followed = ((followedRows ?? []) as ConfessionRow[]).filter((r) => !blockedSet.has(r.author_id));
  const othersRaw = ((allOthersRows ?? []) as ConfessionRow[]).filter(
    (r) => !blockedSet.has(r.author_id) && !effectiveFollowing.includes(r.author_id),
  );
  const popularityScore = (r: ConfessionRow) => r.comment_count * 3 + r.shares_count * 4 + r.poll_yes + r.poll_no;
  const othersSorted = [...othersRaw].sort((a, b) => popularityScore(b) - popularityScore(a));
  const prioritized = [...followed, ...othersSorted];
  const others = prioritized.slice(feedOffset, feedOffset + feedLimit);
  const mine = (myRows ?? []) as ConfessionRow[];
  const combined = [...others, ...mine];

  if (combined.length === 0) {
    const empty: FeedSnapshot = {
      confessions: [],
      commentsByConfession: {},
      userReactions: {},
      pollVotes: {},
      feedPagination: {
        nextOffset: feedOffset + others.length,
        hasMore: prioritized.length > feedOffset + others.length,
        pageSize: feedLimit,
      },
      followingAuthorIds: effectiveFollowing,
    };
    if (!appendPage) empty.myConfessions = [];
    return empty;
  }

  const ids = combined.map((c) => c.id);
  const authorIds = [...new Set(combined.map((c) => c.author_id))];

  const { data: profs } = await supabase.from("profiles").select("id, avatar_url, username").in("id", authorIds);
  const profileById: Record<string, ProfileRow> = Object.fromEntries(
    (profs as ProfileRow[] | null ?? []).map((p) => [p.id, p]),
  );

  const { data: reactRows } = await supabase
    .from("confession_reactions")
    .select("confession_id, user_id, reaction_type")
    .in("confession_id", ids);

  const reactions = (reactRows ?? []) as ReactionRow[];
  const countsByConfession: Record<string, Record<ReactionType, number>> = {};
  const userReactions: Record<string, ReactionType> = {};

  for (const r of reactions) {
    if (!countsByConfession[r.confession_id]) countsByConfession[r.confession_id] = emptyReactions();
    const t = r.reaction_type as ReactionType;
    if (t in countsByConfession[r.confession_id]) {
      countsByConfession[r.confession_id][t] += 1;
    }
    if (r.user_id === userId) {
      userReactions[r.confession_id] = r.reaction_type as ReactionType;
    }
  }

  const { data: commentRows } = await supabase
    .from("comments")
    .select("id, confession_id, author_id, parent_id, anon_name, content, sensitive, shadow_banned, created_at")
    .in("confession_id", ids)
    .order("created_at", { ascending: true });

  const comments = (commentRows ?? []) as CommentRow[];
  const commentAuthorIds = [...new Set(comments.map((c) => c.author_id))];
  const missingProfIds = commentAuthorIds.filter((id) => !profileById[id]);
  if (missingProfIds.length > 0) {
    const { data: moreProfs } = await supabase.from("profiles").select("id, avatar_url, username").in("id", missingProfIds);
    for (const p of (moreProfs as ProfileRow[] | null) ?? []) {
      profileById[p.id] = p;
    }
  }

  const commentsByConfession: Record<string, Comment[]> = {};
  for (const row of comments) {
    const prof = profileById[row.author_id];
    const ca = prof?.avatar_url?.trim();
    const comment: Comment = {
      id: row.id,
      confessionId: row.confession_id,
      authorId: row.author_id,
      authorName: authorLabel(prof, row.anon_name),
      authorAvatar: ca && ca.length > 0 ? ca : DEFAULT_AVATAR,
      content: row.content,
      timestamp: relativeTimeFromIso(row.created_at),
      likes: 0,
      parentId: row.parent_id ?? undefined,
      sensitive: row.sensitive,
      shadowBanned: row.shadow_banned,
    };
    if (!commentsByConfession[row.confession_id]) commentsByConfession[row.confession_id] = [];
    commentsByConfession[row.confession_id].push(comment);
  }

  const { data: pollRows } = await supabase.from("poll_votes").select("confession_id, vote").eq("user_id", userId).in("confession_id", ids);

  const pollVotes: Record<string, "yes" | "no"> = {};
  for (const pv of (pollRows ?? []) as PollVoteRow[]) {
    if (pv.vote === "yes" || pv.vote === "no") pollVotes[pv.confession_id] = pv.vote;
  }

  const mappedOthers = others.map((row) => mapRowToConfession(row, profileById, countsByConfession));
  const mappedMine = mine.map((row) => mapRowToConfession(row, profileById, countsByConfession));

  const out: FeedSnapshot = {
    confessions: mappedOthers,
    commentsByConfession,
    userReactions,
    pollVotes,
    feedPagination: {
      nextOffset: feedOffset + others.length,
      hasMore: prioritized.length > feedOffset + others.length,
      pageSize: feedLimit,
    },
    followingAuthorIds: effectiveFollowing,
  };
  if (!appendPage) out.myConfessions = mappedMine;
  return out;
}

/** Single confession for detail / OG / public share (RLS must allow read). */
export async function buildConfessionDetail(
  supabase: SupabaseClient,
  viewerId: string | undefined,
  confessionId: string,
): Promise<
  | {
      confession: Confession;
      comments: Comment[];
      userReaction?: ReactionType;
      pollVote?: "yes" | "no";
    }
  | { error: string; status: number }
> {
  const { data: row, error: rowErr } = await supabase.from("confessions").select(SELECT_COLS).eq("id", confessionId).maybeSingle();

  if (rowErr) return { error: rowErr.message, status: 500 };
  if (!row) return { error: "Confession not found.", status: 404 };

  const r = row as ConfessionRow;
  const authorIds = [r.author_id];

  const { data: profs } = await supabase.from("profiles").select("id, avatar_url, username").in("id", authorIds);
  const profileById: Record<string, ProfileRow> = Object.fromEntries(
    ((profs as ProfileRow[] | null) ?? []).map((p) => [p.id, p]),
  );

  const { data: reactRows } = await supabase
    .from("confession_reactions")
    .select("confession_id, user_id, reaction_type")
    .eq("confession_id", confessionId);

  const reactions = (reactRows ?? []) as ReactionRow[];
  const countsByConfession: Record<string, Record<ReactionType, number>> = {};
  let userReaction: ReactionType | undefined;

  for (const react of reactions) {
    if (!countsByConfession[react.confession_id]) countsByConfession[react.confession_id] = emptyReactions();
    const t = react.reaction_type as ReactionType;
    if (t in countsByConfession[react.confession_id]) {
      countsByConfession[react.confession_id][t] += 1;
    }
    if (viewerId && react.user_id === viewerId) {
      userReaction = react.reaction_type as ReactionType;
    }
  }

  const { data: commentRows } = await supabase
    .from("comments")
    .select("id, confession_id, author_id, parent_id, anon_name, content, sensitive, shadow_banned, created_at")
    .eq("confession_id", confessionId)
    .order("created_at", { ascending: true });

  const comments = (commentRows ?? []) as CommentRow[];
  const commentAuthorIds = [...new Set(comments.map((c) => c.author_id))];
  const missingProfIds = commentAuthorIds.filter((id) => !profileById[id]);
  if (missingProfIds.length > 0) {
    const { data: moreProfs } = await supabase.from("profiles").select("id, avatar_url, username").in("id", missingProfIds);
    for (const p of (moreProfs as ProfileRow[] | null) ?? []) {
      profileById[p.id] = p;
    }
  }

  const mappedComments: Comment[] = [];
  for (const row of comments) {
    const prof = profileById[row.author_id];
    const ca = prof?.avatar_url?.trim();
    mappedComments.push({
      id: row.id,
      confessionId: row.confession_id,
      authorId: row.author_id,
      authorName: authorLabel(prof, row.anon_name),
      authorAvatar: ca && ca.length > 0 ? ca : DEFAULT_AVATAR,
      content: row.content,
      timestamp: relativeTimeFromIso(row.created_at),
      likes: 0,
      parentId: row.parent_id ?? undefined,
      sensitive: row.sensitive,
      shadowBanned: row.shadow_banned,
    });
  }

  let pollVote: "yes" | "no" | undefined;
  if (viewerId) {
    const { data: pv } = await supabase
      .from("poll_votes")
      .select("vote")
      .eq("confession_id", confessionId)
      .eq("user_id", viewerId)
      .maybeSingle();
    if (pv?.vote === "yes" || pv?.vote === "no") pollVote = pv.vote;
  }

  const confession = mapRowToConfession(r, profileById, countsByConfession);
  return { confession, comments: mappedComments, userReaction, pollVote };
}
