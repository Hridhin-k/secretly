"use client";

import React from "react";
import Link from "next/link";
import {
  Shield,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
  Users,
  UserMinus,
  Search,
  Trash2,
  RefreshCw,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { safeAvatarSrc } from "../lib/utils";
import { useAppData } from "../config/site-config-context";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { useMockSocial } from "../social/mock-social";
import { ConfessionCard } from "../components/ConfessionCard";
import type { Confession } from "../types";

type ProfilePayload = {
  profile: {
    id: string;
    username: string;
    avatarUrl: string | null;
    levelLabel: string;
    createdAt: string;
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
    isBlockedByMe: boolean;
    isBlockingMe: boolean;
    isSelf: boolean;
  };
  confessions: Array<{ id: string }>;
  followers: Array<{ id: string; username: string; avatarUrl: string | null }>;
};

function reactionTotal(c: { likes: number; reactionCounts?: Record<"like" | "funny" | "relatable" | "controversial", number> }) {
  if (!c.reactionCounts) return c.likes;
  return c.reactionCounts.like + c.reactionCounts.funny + c.reactionCounts.relatable + c.reactionCounts.controversial;
}

export const Vault = () => {
  const appData = useAppData();
  const { user } = useAuth();
  const { myConfessions, isCommunityFeed, deleteConfession } = useMockSocial();
  const { hideStaticData } = useHideStaticData();
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"newest" | "oldest" | "popular">("newest");
  const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(null);
  const [profileMeta, setProfileMeta] = React.useState<ProfilePayload["profile"] | null>(null);
  const [followers, setFollowers] = React.useState<ProfilePayload["followers"]>([]);
  const [metaLoading, setMetaLoading] = React.useState(false);
  const [metaError, setMetaError] = React.useState<string | null>(null);
  const [passcode, setPasscode] = React.useState("");
  const [currentPasscode, setCurrentPasscode] = React.useState("");
  const [vaultToken, setVaultToken] = React.useState<string | null>(null);
  const [savedConfessions, setSavedConfessions] = React.useState<Confession[]>([]);
  const [savedLoading, setSavedLoading] = React.useState(false);
  const [savedError, setSavedError] = React.useState<string | null>(null);
  const [savedPagination, setSavedPagination] = React.useState({ nextOffset: 0, hasMore: true, pageSize: 8 });
  const [passcodeMode, setPasscodeMode] = React.useState<"unlock" | "set">("unlock");
  const statIconMap = { Star, Heart, MessageCircle };

  const refreshProfileMeta = React.useCallback(async () => {
    if (!user || !isCommunityFeed) return;
    setMetaLoading(true);
    setMetaError(null);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(user.username)}`, { credentials: "include" });
      const data = (await res.json().catch(() => ({}))) as ProfilePayload & { error?: string };
      if (!res.ok || !data.profile) {
        setMetaError(data.error ?? "Unable to load profile stats.");
        return;
      }
      setProfileMeta(data.profile);
      setFollowers(data.followers ?? []);
    } finally {
      setMetaLoading(false);
    }
  }, [user, isCommunityFeed]);

  React.useEffect(() => {
    void refreshProfileMeta();
  }, [refreshProfileMeta]);

  const loadSaved = React.useCallback(
    async (opts?: { reset?: boolean; tokenOverride?: string }) => {
      const token = opts?.tokenOverride ?? vaultToken;
      if (!token) return;
      const offset = opts?.reset ? 0 : savedPagination.nextOffset;
      const limit = savedPagination.pageSize;
      setSavedLoading(true);
      setSavedError(null);
      try {
        const res = await fetch(`/api/vault/saved?offset=${offset}&limit=${limit}`, {
          credentials: "include",
          headers: { "x-vault-token": token },
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          confessions?: Confession[];
          pagination?: { nextOffset: number; hasMore: boolean; pageSize: number };
        };
        if (!res.ok) {
          setSavedError(data.error ?? "Unable to load saved confessions.");
          if (res.status === 403) {
            setVaultToken(null);
            sessionStorage.removeItem("secretly.vault.token");
            setSavedConfessions([]);
          }
          return;
        }
        setSavedConfessions((prev) => (opts?.reset ? data.confessions ?? [] : [...prev, ...(data.confessions ?? [])]));
        if (data.pagination) setSavedPagination(data.pagination);
      } finally {
        setSavedLoading(false);
      }
    },
    [savedPagination.nextOffset, savedPagination.pageSize, vaultToken],
  );

  React.useEffect(() => {
    const token = sessionStorage.getItem("secretly.vault.token");
    if (!token) return;
    setVaultToken(token);
    void loadSaved({ reset: true, tokenOverride: token });
  }, [loadSaved]);

  const visibleMyConfessions = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = q
      ? myConfessions.filter(
          (c) =>
            c.content.toLowerCase().includes(q) ||
            c.tags.some((t) => t.toLowerCase().includes(q)) ||
            c.authorName.toLowerCase().includes(q),
        )
      : [...myConfessions];

    if (sortBy === "popular") {
      rows = rows.sort((a, b) => reactionTotal(b) - reactionTotal(a));
    } else if (sortBy === "oldest") {
      rows = rows.sort((a, b) => {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return at - bt;
      });
    } else {
      rows = rows.sort((a, b) => {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bt - at;
      });
    }
    return rows;
  }, [myConfessions, search, sortBy]);

  const profileWhispers = (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black tracking-tight">Your whispers</h2>
          <p className="text-xs text-white/45 mt-1">
            Search, sort, and manage your posts from one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your whispers..."
              className="w-56 bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary/40"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "newest" | "oldest" | "popular")}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary/40"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="popular">Most reacted</option>
          </select>
        </div>
      </div>
      {visibleMyConfessions.length === 0 ? (
        <p className="text-sm text-white/45 py-8 rounded-2xl border border-white/10 bg-white/5 px-6">
          {user
            ? search.trim()
              ? "No whispers match your search."
              : "You have not posted a whisper yet. Use Whisper on the sidebar to add one—it will show up here, not on the main feed."
            : "Sign in to see your whispers here."}
        </p>
      ) : (
        <div className="space-y-8">
          {visibleMyConfessions.map((c, index) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <div className="mb-2 flex justify-end">
                <button
                  type="button"
                  disabled={pendingDeleteId === c.id}
                  onClick={async () => {
                    if (!confirm("Delete this whisper permanently?")) return;
                    setPendingDeleteId(c.id);
                    try {
                      await deleteConfession(c.id);
                    } finally {
                      setPendingDeleteId(null);
                    }
                  }}
                  className="text-xs text-red-300 hover:text-red-200 flex items-center gap-1 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
              <ConfessionCard confession={c} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );

  if (hideStaticData) {
    return (
      <div className="flex-1 max-w-5xl mx-auto space-y-8 sm:space-y-10 py-6 sm:py-10 lg:py-12 px-1 sm:px-3 lg:px-8">
        <h1 className="text-4xl font-display font-black tracking-tight">Vault</h1>
        {profileWhispers}
        <p className="max-w-xl text-white/50">
          Demo profile, saved cards, and security copy from <code className="text-white/70">site_config</code> are hidden while
          &quot;Static data: off&quot; is enabled (dev toggle, bottom-right).
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-5xl mx-auto space-y-8 sm:space-y-12 py-6 sm:py-10 lg:py-12 px-1 sm:px-3 lg:px-8">
      <div className="relative rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8 md:p-10 overflow-hidden bg-gradient-to-br from-surface to-background border border-white/5">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
          <div className="relative group">
            <div className="absolute -inset-4 bg-gradient-to-r from-primary to-secondary rounded-[2.5rem] opacity-20 blur-2xl group-hover:opacity-40 transition-all duration-700" />
            <img 
              src={safeAvatarSrc(user && isCommunityFeed ? user.avatar : appData.vault.profile.avatar)}
              alt="Profile" 
              className="relative w-28 h-28 sm:w-40 sm:h-40 rounded-2xl sm:rounded-[2rem] object-cover border-4 border-background shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-2 -right-2 bg-primary p-3 rounded-2xl border-4 border-background shadow-xl">
              <ShieldCheck className="w-6 h-6 text-background" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black tracking-tighter break-words">
                {profileMeta?.username ?? (user && isCommunityFeed ? user.username : appData.vault.profile.name)}
              </h1>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full w-fit mx-auto md:mx-0">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">{appData.vault.profile.status}</span>
              </div>
            </div>
            
            <p className="text-sm sm:text-base lg:text-lg text-white/50 font-medium max-w-xl">
              {user && isCommunityFeed
                ? `${profileMeta?.levelLabel ?? user.levelLabel} · ${myConfessions.length} whisper${myConfessions.length === 1 ? "" : "s"}`
                : appData.vault.profile.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-8 pt-3 sm:pt-4">
              {(user && isCommunityFeed
                ? [
                    { label: "Whispers", value: String(myConfessions.length), icon: "MessageCircle" as const },
                    { label: "Followers", value: String(profileMeta?.followersCount ?? 0), icon: "Star" as const },
                    { label: "Following", value: String(profileMeta?.followingCount ?? 0), icon: "Heart" as const },
                  ]
                : appData.vault.stats
              ).map((stat, i) => {
                const StatIcon = statIconMap[stat.icon];
                return (
                <div key={i} className="flex items-center gap-3 group cursor-pointer">
                  <div className="p-2 bg-white/5 rounded-xl group-hover:bg-primary/10 transition-all">
                    <StatIcon className="w-4 h-4 text-white/40 group-hover:text-primary transition-all" />
                  </div>
                  <div>
                    <p className="text-xl font-display font-black tracking-tight">{stat.value}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/20">{stat.label}</p>
                  </div>
                </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={() => void refreshProfileMeta()}
              className="btn-primary flex items-center justify-center gap-2"
              disabled={metaLoading}
            >
              <RefreshCw className={`w-5 h-5 ${metaLoading ? "animate-spin" : ""}`} />
              <span>Refresh Stats</span>
            </button>
            <button
              type="button"
              className="btn-secondary flex items-center justify-center gap-2"
              onClick={async () => {
                const url = `${window.location.origin}/u/${encodeURIComponent(
                  profileMeta?.username ?? user?.username ?? "",
                )}`;
                await navigator.clipboard.writeText(url);
              }}
            >
              <Share2 className="w-5 h-5" />
              <span>Copy Profile Link</span>
            </button>
          </div>
        </div>
      </div>

      {profileWhispers}

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-black tracking-tight">Saved to Vault</h2>
          <span className="text-xs text-white/40 uppercase tracking-widest font-bold">
            {savedConfessions.length} item{savedConfessions.length === 1 ? "" : "s"}
          </span>
        </div>
        {!vaultToken ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
            <p className="text-sm text-white/70">
              Saved confessions are locked. Enter your vault passcode to access them quickly and securely.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPasscodeMode("unlock")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${passcodeMode === "unlock" ? "bg-primary/20 border-primary/40" : "bg-white/5 border-white/10"}`}
              >
                Unlock
              </button>
              <button
                type="button"
                onClick={() => setPasscodeMode("set")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${passcodeMode === "set" ? "bg-secondary/20 border-secondary/40" : "bg-white/5 border-white/10"}`}
              >
                Set / change passcode
              </button>
            </div>
            {passcodeMode === "set" && (
              <input
                type="password"
                value={currentPasscode}
                onChange={(e) => setCurrentPasscode(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"
                placeholder="Current passcode (only if already set)"
              />
            )}
            <div className="flex gap-2">
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"
                placeholder="Vault passcode"
              />
              <button
                type="button"
                onClick={async () => {
                  setSavedError(null);
                  const res = await fetch("/api/vault/passcode", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      mode: passcodeMode,
                      passcode,
                      currentPasscode,
                    }),
                  });
                  const data = (await res.json().catch(() => ({}))) as {
                    error?: string;
                    token?: string;
                  };
                  if (!res.ok) {
                    setSavedError(data.error ?? "Vault action failed.");
                    return;
                  }
                  if (passcodeMode === "unlock" && data.token) {
                    setVaultToken(data.token);
                    sessionStorage.setItem("secretly.vault.token", data.token);
                    setSavedPagination({ nextOffset: 0, hasMore: true, pageSize: 8 });
                    await loadSaved({ reset: true, tokenOverride: data.token });
                  } else {
                    setSavedError("Passcode saved. You can unlock now.");
                    setPasscodeMode("unlock");
                  }
                }}
                className="btn-primary px-4 py-2 text-sm"
              >
                {passcodeMode === "unlock" ? "Unlock" : "Save"}
              </button>
            </div>
            {savedError && <p className="text-xs text-red-300">{savedError}</p>}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex justify-end">
              <button
                type="button"
                className="text-xs text-white/60 hover:text-white"
                onClick={async () => {
                  await fetch("/api/vault/passcode", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json", "x-vault-token": vaultToken },
                    body: JSON.stringify({ mode: "lock" }),
                  });
                  setVaultToken(null);
                  sessionStorage.removeItem("secretly.vault.token");
                  setSavedConfessions([]);
                }}
              >
                Lock vault
              </button>
            </div>
            {savedConfessions.length === 0 && !savedLoading ? (
              <p className="text-sm text-white/45 py-8 rounded-2xl border border-white/10 bg-white/5 px-6">
                No saved confessions yet. Use the three dots on any confession card and choose <b>Add to Vault</b>.
              </p>
            ) : null}
            {savedConfessions.map((c) => (
              <ConfessionCard key={`saved-${c.id}`} confession={c} />
            ))}
            {savedPagination.hasMore && (
              <button
                type="button"
                disabled={savedLoading}
                onClick={() => void loadSaved()}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-50"
              >
                {savedLoading ? "Loading..." : "Load more"}
              </button>
            )}
            {savedError && <p className="text-xs text-red-300">{savedError}</p>}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <section className="xl:col-span-2 glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-display font-black tracking-tight">Account Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-white/45 text-xs uppercase tracking-widest font-bold">Total reactions</p>
              <p className="text-2xl font-display font-black mt-1">
                {myConfessions.reduce((sum, c) => sum + reactionTotal(c), 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-white/45 text-xs uppercase tracking-widest font-bold">Total comments</p>
              <p className="text-2xl font-display font-black mt-1">
                {myConfessions.reduce((sum, c) => sum + c.comments, 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-white/45 text-xs uppercase tracking-widest font-bold">Shares</p>
              <p className="text-2xl font-display font-black mt-1">
                {myConfessions.reduce((sum, c) => sum + c.shares, 0)}
              </p>
            </div>
          </div>
          <div className="text-xs text-white/40">
            {metaError ? metaError : "Stats are calculated from your current live whispers."}
          </div>
        </section>

        <section className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-secondary/10 rounded-xl border border-secondary/20">
              <Users className="w-5 h-5 text-secondary" />
            </div>
            <h2 className="text-xl font-display font-black tracking-tight">Followers</h2>
          </div>
          {!followers.length ? (
            <p className="text-sm text-white/45">No followers yet.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-auto pr-1">
              {followers.map((f) => (
                <div key={f.id} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                  <Link href={`/u/${encodeURIComponent(f.username)}`} className="flex items-center gap-2 min-w-0 hover:text-primary">
                    <img
                      src={safeAvatarSrc(f.avatarUrl)}
                      alt={f.username}
                      className="w-7 h-7 rounded-lg object-cover border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-sm truncate">{f.username}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/users/${encodeURIComponent(f.username)}/remove-follower`, {
                        method: "POST",
                        credentials: "include",
                      });
                      await refreshProfileMeta();
                    }}
                    className="text-xs text-red-300 hover:text-red-200 flex items-center gap-1"
                  >
                    <UserMinus className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
