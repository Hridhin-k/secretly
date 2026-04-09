"use client";

import React from "react";
import Link from "next/link";
import { TrendingUp, Flame, Star, MessageCircle, Heart, ArrowUpRight, Search } from "lucide-react";
import { motion } from "motion/react";
import { cn, safeAvatarSrc } from "../lib/utils";
import { useAuth } from "../auth/auth-provider";
import { useMockSocial } from "../social/mock-social";
import { ConfessionCard } from "../components/ConfessionCard";
import type { Confession } from "../types";

const TOPIC_GRADIENTS = [
  "from-violet-600/90 via-purple-900/40 to-fuchsia-950/80",
  "from-orange-500/85 to-rose-950/80",
  "from-cyan-600/80 to-blue-950/80",
  "from-emerald-600/80 to-slate-950/80",
  "from-amber-500/75 to-stone-900/80",
  "from-pink-600/80 to-indigo-950/80",
];

const ICON_ROTATION = [Flame, Star, Heart, MessageCircle] as const;

function reactionSum(c: Confession): number {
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

function fmtCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function excerpt(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  return `${t.slice(0, max).trim()}…`;
}

export const Trending = () => {
  const { user } = useAuth();
  const {
    feedLoading,
    isCommunityFeed,
    confessions,
    trending,
    topHashtagRows,
    trendingStats,
  } = useMockSocial();

  const [query, setQuery] = React.useState("");

  const displayTrending = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return trending;
    return trending.filter(
      (c) =>
        c.content.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q)) ||
        c.authorName.toLowerCase().includes(q),
    );
  }, [trending, query]);

  const displayHashtags = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topHashtagRows;
    return topHashtagRows.filter((r) => r.tag.toLowerCase().includes(q));
  }, [topHashtagRows, query]);

  const topPick = displayTrending[0];
  const tagLarge = !topPick && displayHashtags[0] ? displayHashtags[0] : null;
  const smallHashtags = topPick
    ? displayHashtags.slice(0, 5)
    : tagLarge
      ? displayHashtags.slice(1, 6)
      : displayHashtags.slice(0, 6);

  const statsStrip = React.useMemo(
    () => [
      {
        label: "Whispers in feed",
        value: fmtCount(trendingStats.totalWhispers),
        icon: MessageCircle as typeof MessageCircle,
        color: "text-cyan-300",
      },
      {
        label: "Reactions (all types)",
        value: fmtCount(trendingStats.totalReactions),
        icon: Heart,
        color: "text-rose-300",
      },
      {
        label: "Comments",
        value: fmtCount(trendingStats.totalComments),
        icon: Star,
        color: "text-amber-300",
      },
      {
        label: "Unique voices",
        value: fmtCount(trendingStats.activeVoices),
        icon: Flame,
        color: "text-violet-300",
      },
    ],
    [trendingStats],
  );

  const showEmpty = !feedLoading && confessions.length === 0;

  return (
    <div className="flex-1 max-w-6xl mx-auto space-y-8 sm:space-y-12 py-6 sm:py-10 lg:py-12 px-1 sm:px-3 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-primary/10 w-fit px-4 py-2 rounded-full border border-primary/20">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-widest text-primary">Live trends</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tighter leading-[1.05]">
            What&apos;s the world <br /> <span className="text-secondary italic">whispering</span> about?
          </h1>
          <p className="text-sm text-white/45 max-w-lg">
            Rankings use engagement with a time decay (same score as Home). Hashtags are counted from the
            community feed you see when signed in—your own posts stay on your profile, not here.
          </p>
        </div>

        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-secondary transition-all" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics & whispers…"
            className="w-full bg-white/5 border border-border rounded-xl sm:rounded-2xl pl-11 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-4 focus:outline-none focus:border-secondary/50 focus:bg-white/10 transition-all font-medium text-sm"
            aria-label="Filter trends"
          />
        </div>
      </div>

      {feedLoading && (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-12 text-center text-sm text-white/45">
          Loading community signals…
        </p>
      )}

      {showEmpty && !feedLoading && (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-10 text-center text-sm text-white/50 max-w-lg mx-auto">
          {user && isCommunityFeed
            ? "Nothing to rank yet. When others post, hashtags and hot whispers show up here automatically."
            : user
              ? "No confessions in your feed yet. Post from Home, or check back once the community is active."
              : "Sign in to load the live community feed. Without an account you only see local demo data on Home."}
        </p>
      )}

      {!feedLoading && !showEmpty && (
        <>
          <div className="space-y-6">
            {topPick && (
              <Link
                href={`/confession/${topPick.id}`}
                className={cn(
                  "block group relative rounded-2xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-10 overflow-hidden border border-white/5 cursor-pointer transition-all duration-500 hover:scale-[1.005] hover:shadow-2xl",
                  "bg-gradient-to-br from-primary/30 via-background to-secondary/20",
                )}
              >
                <div className="absolute -top-12 -right-12 p-8 opacity-10 group-hover:opacity-15 transition-all duration-700">
                  <Flame className="w-48 h-48 text-white" />
                </div>
                <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                  <div className="space-y-4 max-w-3xl">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                        <TrendingUp className="w-6 h-6 text-secondary" />
                      </div>
                      <p className="text-xs font-black uppercase tracking-widest text-secondary/90">Top whisper</p>
                    </div>
                    <h2 className="font-display font-black tracking-tight text-2xl sm:text-3xl md:text-5xl leading-tight">
                      {excerpt(topPick.content, 220)}
                    </h2>
                    <p className="text-sm font-bold text-white/40">
                      {fmtCount(reactionSum(topPick))} reactions · {fmtCount(topPick.comments)} comments ·{" "}
                      {topPick.timestamp}
                    </p>
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-4 shrink-0">
                    <ArrowUpRight className="w-8 h-8 text-white/25 group-hover:text-white transition-all hidden md:block" />
                    <div className="flex -space-x-3">
                      {displayTrending.slice(0, 4).map((c) => (
                        <img
                          key={c.id}
                          src={safeAvatarSrc(c.authorAvatar)}
                          alt=""
                          className="w-11 h-11 rounded-full border-2 border-background object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>
                    <p className="text-xs font-bold text-white/45 text-right max-w-[12rem]">
                      Voices trending in your feed
                    </p>
                  </div>
                </div>
              </Link>
            )}

            {tagLarge && !topPick && (
              <div
                className={cn(
                  "relative rounded-[2.5rem] p-8 md:p-10 overflow-hidden border border-white/5 bg-gradient-to-br",
                  TOPIC_GRADIENTS[0],
                )}
              >
                <div className="absolute -top-12 -right-12 p-8 opacity-10">
                  <Star className="w-48 h-48 text-white" />
                </div>
                <div className="relative z-10 space-y-2">
                  <p className="text-xs font-black uppercase tracking-widest text-white/50">Top hashtag</p>
                  <h2 className="font-display font-black tracking-tight text-4xl md:text-6xl">{tagLarge.tag}</h2>
                  <p className="text-sm font-bold text-white/55 uppercase tracking-widest">
                    {tagLarge.count} whispers in feed
                  </p>
                </div>
              </div>
            )}

            {smallHashtags.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {smallHashtags.map((row, index) => {
                  const TopicIcon = ICON_ROTATION[index % ICON_ROTATION.length];
                  return (
                    <motion.div
                      key={row.tag}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        "group relative rounded-[2.5rem] p-6 overflow-hidden border border-white/5 min-h-[160px] flex flex-col justify-between",
                        "bg-gradient-to-br",
                        TOPIC_GRADIENTS[(index + (topPick ? 1 : 0)) % TOPIC_GRADIENTS.length],
                      )}
                    >
                      <div className="absolute -top-8 -right-8 opacity-10 group-hover:opacity-15 transition-all">
                        <TopicIcon className="w-28 h-28 text-white" />
                      </div>
                      <div className="relative z-10 w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                        <TopicIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-display font-black tracking-tight text-xl md:text-2xl">{row.tag}</h3>
                        <p className="text-xs font-bold text-white/45 uppercase tracking-widest mt-2">
                          {row.count} in feed
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {displayTrending.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-2xl font-display font-black tracking-tight">Rising whispers</h2>
              <p className="text-sm text-white/45 -mt-2">
                Same top list as Home—sorted by reactions with time decay. Click a card to open the thread.
              </p>
              <div className="space-y-6">
                {displayTrending.map((c, index) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <ConfessionCard confession={c} />
                  </motion.div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {!feedLoading && !showEmpty && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
          {statsStrip.map((stat, i) => {
            const StatIcon = stat.icon;
            return (
              <div
                key={stat.label}
                className="glass rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-4 hover:bg-white/5 transition-all group"
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 group-hover:scale-110 transition-all",
                    stat.color,
                  )}
                >
                  <StatIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-white/30">{stat.label}</p>
                  <h4 className="text-3xl font-display font-black tracking-tight">{stat.value}</h4>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
