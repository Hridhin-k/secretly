"use client";

import React from "react";
import { useAppData } from "../config/site-config-context";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { containsToxicContent, detectMood, extractHashtags, isSensitiveContent } from "../lib/moderation";
import type {
  AppNotification,
  Comment,
  Confession,
  ConfessionCategory,
  MoodTag,
  ReactionType,
  ReportItem,
  AppData,
} from "../types";

type CreateConfessionInput = {
  content: string;
  atmosphere: Confession["atmosphere"];
  category: ConfessionCategory;
  city?: string;
  image?: string;
  voiceNoteUrl?: string;
  disappearing24h?: boolean;
  pollQuestion?: string;
  vaultOnly?: boolean;
};

type CreateCommentInput = {
  confessionId: string;
  content: string;
  parentId?: string;
};

function totalReactionsOnConfession(c: Confession): number {
  if (c.reactionCounts) {
    return (
      c.reactionCounts.like +
      c.reactionCounts.funny +
      c.reactionCounts.relatable +
      c.reactionCounts.controversial
    );
  }
  return c.likes;
}

type SocialContextValue = {
  /** Home feed: other users only (yours are in `myConfessions`). */
  confessions: Confession[];
  /** Your posts — shown on profile / Vault, not in the main feed. */
  myConfessions: Confession[];
  /** True while fetching `/api/feed` (logged-in + Supabase). */
  feedLoading: boolean;
  /** Feed rows come from Postgres (all visible users), not local/demo seed. */
  isCommunityFeed: boolean;
  commentsByConfession: Record<string, Comment[]>;
  bookmarks: string[];
  notifications: AppNotification[];
  trending: Confession[];
  dailyHighlights: Confession[];
  topHashtags: string[];
  /** Hashtags sorted by frequency in the current feed (for Trending UI). */
  topHashtagRows: { tag: string; count: number }[];
  /** Rollups over the visible community feed (for Trending / stats). */
  trendingStats: {
    totalWhispers: number;
    totalReactions: number;
    totalComments: number;
    activeVoices: number;
  };
  createConfession: (input: CreateConfessionInput) => Promise<{ ok: boolean; error?: string }>;
  reactToConfession: (confessionId: string, reaction: ReactionType) => void;
  votePoll: (confessionId: string, vote: "yes" | "no") => void;
  createComment: (input: CreateCommentInput) => Promise<{ ok: boolean; error?: string }>;
  reportTarget: (targetType: "confession" | "comment", targetId: string, reason: string) => void;
  toggleBookmark: (confessionId: string) => void;
  shareConfessionCard: (confession: Confession) => void;
  markAllNotificationsRead: () => Promise<void>;
  getReplySuggestions: (mood: MoodTag) => string[];
  /** Community feed pagination (remote feed only). */
  feedHasMore: boolean;
  feedLoadingMore: boolean;
  loadMoreFeed: () => Promise<void>;
  deleteConfession: (id: string) => Promise<boolean>;
};

const SOCIAL_STATE_KEY = "secretly.mock.social.state";

const SocialContext = React.createContext<SocialContextValue | null>(null);

function nowIso() {
  return new Date().toISOString();
}

function relativeTime(iso: string) {
  const delta = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(delta / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function supabasePublicConfigured() {
  return typeof window !== "undefined" && Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

function scoreConfession(c: Confession) {
  const created = c.createdAt ? new Date(c.createdAt).getTime() : Date.now();
  const hoursOld = Math.max(1, (Date.now() - created) / 3_600_000);
  const reactions = c.reactionCounts
    ? c.reactionCounts.like + c.reactionCounts.funny + c.reactionCounts.relatable + c.reactionCounts.controversial
    : c.likes;
  return reactions / Math.pow(hoursOld, 1.15);
}

function buildLocalSeedState(ad: AppData, userId?: string) {
  const seedConfessions: Confession[] = ad.confessions.map((c, i) => ({
    ...c,
    createdAt: new Date(Date.now() - (i + 1) * 60 * 60 * 1000).toISOString(),
    timestamp: c.timestamp ?? "1h ago",
    category: c.category ?? "Love",
    mood: c.mood ?? detectMood(c.content),
    sensitive: false,
    shadowBanned: false,
    reactionCounts: {
      like: c.likes,
      funny: Math.floor(c.likes * 0.25),
      relatable: Math.floor(c.likes * 0.35),
      controversial: Math.floor(c.likes * 0.07),
    },
  }));

  const seedComments: Record<string, Comment[]> = {};
  for (const c of seedConfessions) {
    seedComments[c.id] = ad.confessionDetail.comments.map((entry) => ({
      id: `${c.id}-${entry.id}`,
      confessionId: c.id,
      authorId: `anon-${entry.id}`,
      authorName: entry.author,
      authorAvatar: entry.avatar,
      content: entry.content,
      timestamp: entry.timeAgo,
      likes: 0,
      parentId: undefined,
      sensitive: isSensitiveContent(entry.content),
      shadowBanned: false,
    }));
  }

  const feedOnly =
    userId ? seedConfessions.filter((c) => c.authorId !== userId) : seedConfessions;
  const mineOnly = userId ? seedConfessions.filter((c) => c.authorId === userId) : [];

  return {
    confessions: feedOnly,
    myConfessions: mineOnly,
    commentsByConfession: seedComments,
    bookmarks: [] as string[],
    reports: [] as ReportItem[],
    notifications: [] as AppNotification[],
    lastPostAtByUser: {} as Record<string, string>,
    shadowBannedUsers: [] as string[],
    userReactions: {} as Record<string, ReactionType>,
    pollVotes: {} as Record<string, "yes" | "no">,
    toxicStrikeByUser: {} as Record<string, number>,
  };
}

type SocialState = ReturnType<typeof buildLocalSeedState>;

function emptySocialState(): SocialState {
  return {
    confessions: [],
    myConfessions: [],
    commentsByConfession: {},
    bookmarks: [],
    reports: [],
    notifications: [],
    lastPostAtByUser: {},
    shadowBannedUsers: [],
    userReactions: {},
    pollVotes: {},
    toxicStrikeByUser: {},
  };
}

function readState(): SocialState {
  if (typeof window === "undefined") return emptySocialState();
  const raw = window.localStorage.getItem(SOCIAL_STATE_KEY);
  if (!raw) return emptySocialState();
  try {
    const parsed = JSON.parse(raw) as Partial<SocialState>;
    return {
      ...emptySocialState(),
      ...parsed,
      myConfessions: parsed.myConfessions ?? [],
    };
  } catch {
    return emptySocialState();
  }
}

export function MockSocialProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { hideStaticData } = useHideStaticData();
  const appDataConfig = useAppData();
  const [state, setState] = React.useState<SocialState>(() => emptySocialState());
  const [useRemoteFeed, setUseRemoteFeed] = React.useState(false);
  const [feedLoading, setFeedLoading] = React.useState(false);
  const [feedLoadingMore, setFeedLoadingMore] = React.useState(false);
  const [feedPagination, setFeedPagination] = React.useState<{
    nextOffset: number;
    hasMore: boolean;
    pageSize: number;
  } | null>(null);
  const localSeedDone = React.useRef(false);
  const feedLenRef = React.useRef(0);
  React.useEffect(() => {
    feedLenRef.current = state.confessions.length;
  }, [state.confessions.length]);

  type RemoteSnap = {
    confessions: Confession[];
    myConfessions?: Confession[];
    commentsByConfession: Record<string, Comment[]>;
    userReactions: Record<string, ReactionType>;
    pollVotes: Record<string, "yes" | "no">;
    feedPagination?: { nextOffset: number; hasMore: boolean; pageSize: number };
  };

  const applyFeedSnapshot = React.useCallback((snap: RemoteSnap, opts?: { merge?: boolean }) => {
    const merge = opts?.merge ?? false;
    setFeedPagination(
      snap.feedPagination
        ? {
            nextOffset: snap.feedPagination.nextOffset,
            hasMore: snap.feedPagination.hasMore,
            pageSize: snap.feedPagination.pageSize,
          }
        : null,
    );
    setState((prev) => ({
      ...prev,
      confessions: merge ? [...prev.confessions, ...snap.confessions] : snap.confessions,
      myConfessions: snap.myConfessions !== undefined ? snap.myConfessions : prev.myConfessions,
      commentsByConfession: merge
        ? { ...prev.commentsByConfession, ...snap.commentsByConfession }
        : snap.commentsByConfession,
      userReactions: merge ? { ...prev.userReactions, ...snap.userReactions } : snap.userReactions,
      pollVotes: merge ? { ...prev.pollVotes, ...snap.pollVotes } : snap.pollVotes,
    }));
  }, []);

  const fetchNotifications = React.useCallback(async () => {
    if (!user?.id || !supabasePublicConfigured() || hideStaticData) return;
    try {
      const nRes = await fetch("/api/notifications", { credentials: "include" });
      if (!nRes.ok) return;
      const nData = (await nRes.json()) as { notifications?: AppNotification[] };
      if (!nData.notifications) return;
      setState((prev) => ({ ...prev, notifications: nData.notifications! }));
    } catch {
      /* ignore */
    }
  }, [user?.id, hideStaticData]);

  const fetchBookmarks = React.useCallback(async () => {
    if (!user?.id || !supabasePublicConfigured() || hideStaticData) return;
    try {
      const res = await fetch("/api/vault/bookmarks", { credentials: "include" });
      if (!res.ok) return;
      const data = (await res.json()) as { ids?: string[] };
      if (!data.ids) return;
      setState((prev) => ({ ...prev, bookmarks: data.ids! }));
    } catch {
      /* ignore */
    }
  }, [user?.id, hideStaticData]);

  React.useEffect(() => {
    if (hideStaticData) {
      localSeedDone.current = false;
    }
  }, [hideStaticData]);

  React.useEffect(() => {
    if (hideStaticData || useRemoteFeed) return;
    // Logged-in users use the real community feed from the API — never hydrate CMS demo confessions.
    if (user?.id && supabasePublicConfigured()) return;
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(SOCIAL_STATE_KEY)) return;
    if (localSeedDone.current) return;
    if (appDataConfig.confessions.length === 0) return;
    localSeedDone.current = true;
    setState(buildLocalSeedState(appDataConfig, user?.id));
  }, [hideStaticData, useRemoteFeed, appDataConfig, user?.id]);

  React.useEffect(() => {
    if (hideStaticData) {
      setUseRemoteFeed(false);
      setFeedLoading(false);
      setFeedPagination(null);
      setState(emptySocialState());
      return;
    }

    if (!user?.id || !supabasePublicConfigured()) {
      setUseRemoteFeed(false);
      setFeedLoading(false);
      setState(readState());
      return;
    }

    let cancelled = false;
    setFeedLoading(true);
    (async () => {
      try {
        const res = await fetch("/api/feed", { credentials: "include" });
        if (cancelled) return;
        if (!res.ok) {
          setUseRemoteFeed(false);
          setFeedPagination(null);
          setState(emptySocialState());
          return;
        }
        const snap = (await res.json()) as RemoteSnap;
        setUseRemoteFeed(true);
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(SOCIAL_STATE_KEY);
        }
        applyFeedSnapshot(snap);
        await fetchNotifications();
        await fetchBookmarks();
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      setFeedLoading(false);
    };
  }, [hideStaticData, user?.id, applyFeedSnapshot, fetchBookmarks, fetchNotifications]);

  React.useEffect(() => {
    if (!useRemoteFeed || !user?.id || hideStaticData) return;
    const id = window.setInterval(() => {
      void fetchNotifications();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [useRemoteFeed, user?.id, hideStaticData, fetchNotifications]);

  React.useEffect(() => {
    if (typeof window === "undefined" || hideStaticData || useRemoteFeed) return;
    window.localStorage.setItem(SOCIAL_STATE_KEY, JSON.stringify(state));
  }, [state, hideStaticData, useRemoteFeed]);

  const visibleConfessions = React.useMemo(() => {
    const active = state.confessions.filter((c) => !c.expiresAt || new Date(c.expiresAt).getTime() > Date.now());
    return active.filter((c) => {
      if (!c.shadowBanned) return true;
      return user ? c.authorId === user.id : false;
    });
  }, [state.confessions, user]);

  const visibleMyConfessions = React.useMemo(() => {
    const active = state.myConfessions.filter((c) => !c.expiresAt || new Date(c.expiresAt).getTime() > Date.now());
    return active.filter((c) => {
      if (!c.shadowBanned) return true;
      return user ? c.authorId === user.id : false;
    });
  }, [state.myConfessions, user]);

  const trending = React.useMemo(
    () => [...visibleConfessions].sort((a, b) => scoreConfession(b) - scoreConfession(a)).slice(0, 10),
    [visibleConfessions],
  );

  const dailyHighlights = React.useMemo(() => {
    const today = new Date().toDateString();
    return [...visibleConfessions]
      .filter((c) => (c.createdAt ? new Date(c.createdAt).toDateString() === today : false))
      .sort((a, b) => scoreConfession(b) - scoreConfession(a))
      .slice(0, 10);
  }, [visibleConfessions]);

  const topHashtagRows = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of visibleConfessions) {
      for (const tag of c.tags) counts[tag] = (counts[tag] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([tag, count]) => ({ tag, count }));
  }, [visibleConfessions]);

  const topHashtags = React.useMemo(
    () => topHashtagRows.slice(0, 8).map((r) => r.tag),
    [topHashtagRows],
  );

  const trendingStats = React.useMemo(() => {
    let totalReactions = 0;
    let totalComments = 0;
    const authors = new Set<string>();
    for (const c of visibleConfessions) {
      totalReactions += totalReactionsOnConfession(c);
      totalComments += c.comments;
      authors.add(c.authorId);
    }
    return {
      totalWhispers: visibleConfessions.length,
      totalReactions,
      totalComments,
      activeVoices: authors.size,
    };
  }, [visibleConfessions]);

  const createConfession = React.useCallback(
    async (input: CreateConfessionInput) => {
      if (!user) return { ok: false, error: "You need to login first." };
      if (!input.content.trim()) return { ok: false, error: "Confession content is required." };

      if (useRemoteFeed) {
        const res = await fetch("/api/confessions", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: input.content.trim(),
            atmosphere: input.atmosphere,
            category: input.category,
            city: input.city,
            image: input.image,
            voiceNoteUrl: input.voiceNoteUrl,
            disappearing24h: input.disappearing24h,
            pollQuestion: input.pollQuestion,
            vaultOnly: input.vaultOnly,
          }),
        });
        let data: { error?: string } = {};
        try {
          data = await res.json();
        } catch {
          /* ignore */
        }
        if (!res.ok) {
          return { ok: false, error: data.error ?? "Failed to post confession." };
        }
        const lim = Math.min(100, Math.max(25, feedLenRef.current + 1));
        const feedRes = await fetch(`/api/feed?feedOffset=0&feedLimit=${lim}`, { credentials: "include" });
        if (feedRes.ok) {
          const snap = (await feedRes.json()) as RemoteSnap;
          applyFeedSnapshot(snap);
        }
        return { ok: true };
      }

      const lastPost = state.lastPostAtByUser[user.id];
      if (lastPost && Date.now() - new Date(lastPost).getTime() < 60_000) {
        return { ok: false, error: "Rate limit: you can post once per minute." };
      }

      const toxic = containsToxicContent(input.content);
      const sensitive = isSensitiveContent(input.content);
      const strikes = (state.toxicStrikeByUser[user.id] ?? 0) + (toxic ? 1 : 0);
      const shadowBanned = strikes >= 3 || state.shadowBannedUsers.includes(user.id);

      if (toxic && !shadowBanned) {
        setState((prev) => ({
          ...prev,
          toxicStrikeByUser: { ...prev.toxicStrikeByUser, [user.id]: strikes },
        }));
        return { ok: false, error: "Blocked by auto moderation: abusive language detected." };
      }

      const tags = Array.from(new Set([...extractHashtags(input.content), `#${input.category.toLowerCase().replace(/\s+/g, "")}`]));
      const mood = detectMood(input.content);
      const createdAt = nowIso();
      const newConfession: Confession = {
        id: crypto.randomUUID(),
        content: input.content.trim(),
        authorId: user.id,
        authorName: user.username,
        authorAvatar: user.avatar,
        timestamp: "just now",
        likes: 0,
        comments: 0,
        shares: 0,
        atmosphere: input.atmosphere,
        tags,
        category: input.category,
        mood,
        locationCity: input.city?.trim() || undefined,
        voiceNoteUrl: input.voiceNoteUrl,
        expiresAt: input.disappearing24h ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : undefined,
        sensitive,
        shadowBanned,
        isPrivate: Boolean(input.vaultOnly),
        createdAt,
        reactionCounts: { like: 0, funny: 0, relatable: 0, controversial: 0 },
        poll: input.pollQuestion?.trim()
          ? { question: input.pollQuestion.trim(), yes: 0, no: 0 }
          : undefined,
      };

      setState((prev) => ({
        ...prev,
        myConfessions: [newConfession, ...prev.myConfessions],
        lastPostAtByUser: { ...prev.lastPostAtByUser, [user.id]: createdAt },
        shadowBannedUsers: shadowBanned && !prev.shadowBannedUsers.includes(user.id)
          ? [...prev.shadowBannedUsers, user.id]
          : prev.shadowBannedUsers,
        toxicStrikeByUser: { ...prev.toxicStrikeByUser, [user.id]: strikes },
        notifications: sensitive
          ? [
              {
                id: crypto.randomUUID(),
                message: "Your confession was flagged as sensitive and will be reviewed.",
                createdAt,
                read: false,
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      }));

      return { ok: true };
    },
    [
      applyFeedSnapshot,
      state.lastPostAtByUser,
      state.shadowBannedUsers,
      state.toxicStrikeByUser,
      useRemoteFeed,
      user,
    ],
  );

  const loadMoreFeed = React.useCallback(async () => {
    if (!useRemoteFeed || !feedPagination?.hasMore || feedLoadingMore) return;
    setFeedLoadingMore(true);
    try {
      const res = await fetch(
        `/api/feed?feedOffset=${feedPagination.nextOffset}&feedLimit=${feedPagination.pageSize}`,
        { credentials: "include" },
      );
      if (!res.ok) return;
      const snap = (await res.json()) as RemoteSnap;
      applyFeedSnapshot(snap, { merge: true });
    } finally {
      setFeedLoadingMore(false);
    }
  }, [useRemoteFeed, feedPagination, feedLoadingMore, applyFeedSnapshot]);

  const deleteConfession = React.useCallback(
    async (id: string) => {
      if (!user) return false;
      if (useRemoteFeed) {
        const res = await fetch(`/api/confessions/${id}`, { method: "DELETE", credentials: "include" });
        if (!res.ok) return false;
      }
      setState((prev) => ({
        ...prev,
        confessions: prev.confessions.filter((c) => c.id !== id),
        myConfessions: prev.myConfessions.filter((c) => c.id !== id),
      }));
      return true;
    },
    [useRemoteFeed, user],
  );

  const reactToConfession = React.useCallback(
    (confessionId: string, reaction: ReactionType) => {
      if (useRemoteFeed) {
        void (async () => {
          await fetch(`/api/confessions/${confessionId}/react`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reaction }),
          });
          const lim = Math.min(100, Math.max(25, feedLenRef.current));
          const feedRes = await fetch(`/api/feed?feedOffset=0&feedLimit=${lim}`, { credentials: "include" });
          if (feedRes.ok) {
            const snap = (await feedRes.json()) as RemoteSnap;
            applyFeedSnapshot(snap);
          }
        })();
        return;
      }
      setState((prev) => {
        const previousReaction = prev.userReactions[confessionId];
        const patch = (item: Confession) => {
          if (item.id !== confessionId) return item;
          const counts = item.reactionCounts ?? { like: 0, funny: 0, relatable: 0, controversial: 0 };
          if (previousReaction) counts[previousReaction] = Math.max(0, counts[previousReaction] - 1);
          counts[reaction] += 1;
          return { ...item, reactionCounts: counts, likes: counts.like };
        };
        return {
          ...prev,
          confessions: prev.confessions.map(patch),
          myConfessions: prev.myConfessions.map(patch),
          userReactions: { ...prev.userReactions, [confessionId]: reaction },
        };
      });
    },
    [applyFeedSnapshot, useRemoteFeed],
  );

  const votePoll = React.useCallback(
    (confessionId: string, vote: "yes" | "no") => {
      if (useRemoteFeed) {
        void (async () => {
          await fetch(`/api/confessions/${confessionId}/poll`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ vote }),
          });
          const lim = Math.min(100, Math.max(25, feedLenRef.current));
          const feedRes = await fetch(`/api/feed?feedOffset=0&feedLimit=${lim}`, { credentials: "include" });
          if (feedRes.ok) {
            const snap = (await feedRes.json()) as RemoteSnap;
            applyFeedSnapshot(snap);
          }
        })();
        return;
      }
      setState((prev) => {
        const previousVote = prev.pollVotes[confessionId];
        const patch = (item: Confession) => {
          if (item.id !== confessionId || !item.poll) return item;
          const poll = { ...item.poll };
          if (previousVote) poll[previousVote] = Math.max(0, poll[previousVote] - 1);
          poll[vote] += 1;
          return { ...item, poll };
        };
        return {
          ...prev,
          confessions: prev.confessions.map(patch),
          myConfessions: prev.myConfessions.map(patch),
          pollVotes: { ...prev.pollVotes, [confessionId]: vote },
        };
      });
    },
    [applyFeedSnapshot, useRemoteFeed],
  );

  const createComment = React.useCallback(
    async (input: CreateCommentInput) => {
      if (!user) return { ok: false, error: "Please login to comment." };
      const body = input.content.trim();
      if (!body) return { ok: false, error: "Comment cannot be empty." };
      if (containsToxicContent(body)) return { ok: false, error: "Comment blocked by moderation." };

      if (useRemoteFeed) {
        const res = await fetch(`/api/confessions/${input.confessionId}/comments`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: body,
            parentId: input.parentId ?? null,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string; comment?: Comment };
        if (!res.ok) {
          return { ok: false, error: data.error ?? "Failed to post comment." };
        }
        if (data.comment) {
          setState((prev) => {
            const comments = prev.commentsByConfession[input.confessionId] ?? [];
            const bump = (c: Confession) =>
              c.id === input.confessionId ? { ...c, comments: c.comments + 1 } : c;
            return {
              ...prev,
              commentsByConfession: {
                ...prev.commentsByConfession,
                [input.confessionId]: [...comments, data.comment!],
              },
              confessions: prev.confessions.map(bump),
              myConfessions: prev.myConfessions.map(bump),
            };
          });
        }
        return { ok: true };
      }

      const newComment: Comment = {
        id: crypto.randomUUID(),
        confessionId: input.confessionId,
        authorId: user.id,
        authorName: user.username,
        authorAvatar: user.avatar,
        content: body,
        timestamp: "just now",
        likes: 0,
        parentId: input.parentId,
        sensitive: isSensitiveContent(body),
        shadowBanned: false,
      };

      setState((prev) => {
        const comments = prev.commentsByConfession[input.confessionId] ?? [];
        const nextComments = {
          ...prev.commentsByConfession,
          [input.confessionId]: [...comments, newComment],
        };
        const bump = (c: Confession) =>
          c.id === input.confessionId ? { ...c, comments: c.comments + 1 } : c;
        return {
          ...prev,
          commentsByConfession: nextComments,
          confessions: prev.confessions.map(bump),
          myConfessions: prev.myConfessions.map(bump),
          notifications: [
            {
              id: crypto.randomUUID(),
              message: input.parentId ? "New reply on a comment thread." : "New comment posted.",
              createdAt: nowIso(),
              read: false,
            },
            ...prev.notifications,
          ],
        };
      });

      return { ok: true };
    },
    [useRemoteFeed, user],
  );

  const reportTarget = React.useCallback((targetType: "confession" | "comment", targetId: string, reason: string) => {
    if (!user) return;
    const report: ReportItem = {
      id: crypto.randomUUID(),
      targetType,
      targetId,
      reason,
      createdAt: nowIso(),
      reporterId: user.id,
    };
    setState((prev) => ({
      ...prev,
      reports: [report, ...prev.reports],
      notifications: [
        {
          id: crypto.randomUUID(),
          message: `Report submitted for ${targetType}.`,
          createdAt: nowIso(),
          read: false,
        },
        ...prev.notifications,
      ],
    }));
  }, [user]);

  const toggleBookmark = React.useCallback((confessionId: string) => {
    if (useRemoteFeed) {
      const isSaved = state.bookmarks.includes(confessionId);
      setState((prev) => ({
        ...prev,
        bookmarks: isSaved ? prev.bookmarks.filter((id) => id !== confessionId) : [confessionId, ...prev.bookmarks],
      }));
      void (async () => {
        const method = isSaved ? "DELETE" : "POST";
        const res = await fetch(`/api/vault/bookmarks/${encodeURIComponent(confessionId)}`, {
          method,
          credentials: "include",
        });
        if (!res.ok) {
          await fetchBookmarks();
        }
      })();
      return;
    }
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(confessionId)
        ? prev.bookmarks.filter((id) => id !== confessionId)
        : [confessionId, ...prev.bookmarks],
    }));
  }, [fetchBookmarks, state.bookmarks, useRemoteFeed]);

  const shareConfessionCard = React.useCallback((confession: Confession) => {
    if (typeof window === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#101018";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ea87ff";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText("Secretly Confession", 80, 120);
    ctx.fillStyle = "#ffffff";
    ctx.font = "34px sans-serif";
    const lines = confession.content.match(/.{1,52}(\s|$)/g) ?? [confession.content];
    lines.slice(0, 12).forEach((line, idx) => ctx.fillText(line.trim(), 80, 240 + idx * 52));
    ctx.fillStyle = "#9ca3af";
    ctx.font = "28px sans-serif";
    ctx.fillText(`${confession.authorName} • ${confession.tags.join(" ")}`, 80, 980);

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `confession-${confession.id}.png`;
    a.click();

    setState((prev) => {
      const bump = (c: Confession) => (c.id === confession.id ? { ...c, shares: c.shares + 1 } : c);
      return {
        ...prev,
        confessions: prev.confessions.map(bump),
        myConfessions: prev.myConfessions.map(bump),
      };
    });
  }, []);

  const markAllNotificationsRead = React.useCallback(async () => {
    if (useRemoteFeed) {
      try {
        await fetch("/api/notifications", { method: "PATCH", credentials: "include" });
      } catch {
        /* ignore */
      }
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [useRemoteFeed]);

  const getReplySuggestions = React.useCallback((mood: MoodTag) => {
    if (mood === "sad") return ["You are not alone.", "Sending support and strength.", "Thanks for sharing honestly."];
    if (mood === "angry") return ["That sounds frustrating.", "Take a breath, you got this.", "Your feelings are valid."];
    if (mood === "funny") return ["This made me laugh!", "Peak chaos energy 😂", "Legendary confession."];
    return ["Thanks for sharing.", "Appreciate your honesty.", "You are heard."];
  }, []);

  const commentsByConfession = React.useMemo(() => {
    const mapped: Record<string, Comment[]> = {};
    for (const [id, comments] of Object.entries(state.commentsByConfession)) {
      mapped[id] = comments.map((c) => ({
        ...c,
        timestamp: c.timestamp.includes("ago") || c.timestamp === "just now" ? c.timestamp : relativeTime(c.timestamp),
      }));
    }
    return mapped;
  }, [state.commentsByConfession]);

  const value = React.useMemo<SocialContextValue>(
    () => ({
      confessions: visibleConfessions.map((c) => ({ ...c, timestamp: c.createdAt ? relativeTime(c.createdAt) : c.timestamp })),
      myConfessions: visibleMyConfessions.map((c) => ({
        ...c,
        timestamp: c.createdAt ? relativeTime(c.createdAt) : c.timestamp,
      })),
      feedLoading,
      isCommunityFeed: useRemoteFeed,
      commentsByConfession,
      bookmarks: state.bookmarks,
      notifications: state.notifications,
      trending,
      dailyHighlights,
      topHashtags,
      topHashtagRows,
      trendingStats,
      createConfession,
      reactToConfession,
      votePoll,
      createComment,
      reportTarget,
      toggleBookmark,
      shareConfessionCard,
      markAllNotificationsRead,
      getReplySuggestions,
      feedHasMore: feedPagination?.hasMore ?? false,
      feedLoadingMore,
      loadMoreFeed,
      deleteConfession,
    }),
    [
      visibleConfessions,
      visibleMyConfessions,
      feedLoading,
      useRemoteFeed,
      commentsByConfession,
      state.bookmarks,
      state.notifications,
      trending,
      dailyHighlights,
      topHashtags,
      topHashtagRows,
      trendingStats,
      createConfession,
      reactToConfession,
      votePoll,
      createComment,
      reportTarget,
      toggleBookmark,
      shareConfessionCard,
      markAllNotificationsRead,
      getReplySuggestions,
      feedPagination,
      feedLoadingMore,
      loadMoreFeed,
      deleteConfession,
    ],
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}

export function useMockSocial() {
  const context = React.useContext(SocialContext);
  if (!context) {
    throw new Error("useMockSocial must be used within MockSocialProvider");
  }
  return context;
}
