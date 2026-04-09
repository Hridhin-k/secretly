"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ConfessionCard } from "../components/ConfessionCard";
import { FeedSkeleton } from "../components/FeedSkeleton";
import { Sparkles, Filter, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useAppData } from "../config/site-config-context";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { useMockSocial } from "../social/mock-social";

export const Home = () => {
  const appData = useAppData();
  const { user } = useAuth();
  const { hideStaticData } = useHideStaticData();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const {
    confessions,
    feedLoading,
    isCommunityFeed,
    trending,
    dailyHighlights,
    topHashtags,
    feedHasMore,
    feedLoadingMore,
    loadMoreFeed,
  } = useMockSocial();

  const filtered = React.useMemo(() => {
    if (!q) return confessions;
    return confessions.filter(
      (c) =>
        c.content.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q)) ||
        c.authorName.toLowerCase().includes(q),
    );
  }, [confessions, q]);

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-8 sm:space-y-10 py-6 sm:py-8 lg:py-10 px-1 sm:px-2 lg:px-6">
      {/* Hero Section */}
      {!hideStaticData && (
      <section className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-10 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-white/5">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/20 blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 w-fit px-4 py-2 rounded-full backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-white/60">{appData.home.heroBadge}</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black tracking-tighter leading-[1.05]">
            {appData.home.heroTitlePrefix} <span className="text-primary italic">{appData.home.heroTitleAccent}</span> {appData.home.heroTitleSuffix}
          </h1>
          
          <p className="text-sm sm:text-base lg:text-lg text-white/50 max-w-xl font-medium">
            {appData.home.heroDescription}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2 sm:pt-4">
            <button className="btn-primary w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg">{appData.home.primaryCta}</button>
            <button className="btn-secondary w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg">{appData.home.secondaryCta}</button>
          </div>
        </div>
      </section>
      )}
      {hideStaticData && (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/50">
          Marketing copy from <code className="text-white/70">site_config</code> is hidden. The feed below only shows live mock/API data.
        </p>
      )}

      {/* Feed Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between sticky top-16 sm:top-20 z-30 bg-background/90 backdrop-blur-xl py-3 border-b border-white/5">
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-1">
          {(hideStaticData ? ["Feed"] : appData.home.feedTabs).map((tab, i) => (
            <button 
              key={tab} 
              className={`text-sm font-bold tracking-tight transition-all relative ${i === 0 ? "text-primary" : "text-white/40 hover:text-white/60"}`}
            >
              {tab}
              {i === 0 && <div className="absolute -bottom-5 left-0 w-full h-1 bg-primary rounded-full shadow-[0_0_10px_rgba(234,135,255,0.8)]" />}
            </button>
          ))}
        </div>

        <button className="self-end sm:self-auto flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-bold text-white/60">
          <Filter className="w-4 h-4" />
          <span>Filter</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Confessions Feed */}
      <div className="space-y-8">
        {q ? (
          <p className="text-sm text-white/45">
            Filter: “{searchParams.get("q")}” —{" "}
            <Link href="/" className="text-primary font-bold hover:underline">
              Clear
            </Link>
          </p>
        ) : null}
        {feedLoading && <FeedSkeleton rows={4} />}
        {!feedLoading && confessions.length === 0 && (
          <p className="text-center text-sm text-white/40 py-12 max-w-md mx-auto">
            {user && isCommunityFeed
              ? "No whispers yet. When other people post, their confessions appear here for everyone—same idea as Reddit or Instagram. You can still open Whisper to post yours."
              : user
                ? "No confessions yet. Post one with Whisper."
                : "Sign in to load the live community feed. Without an account you only see local demo data (if any)."}
          </p>
        )}
        {!feedLoading &&
          filtered.map((confession, index) => (
            <motion.div
              key={confession.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ConfessionCard confession={confession} />
            </motion.div>
          ))}
        {!feedLoading && q && filtered.length === 0 && confessions.length > 0 && (
          <p className="text-center text-sm text-white/45 py-8">No whispers match this filter in your loaded feed.</p>
        )}
      </div>

      {isCommunityFeed && feedHasMore && (
        <div className="flex justify-center py-6">
          <button
            type="button"
            disabled={feedLoadingMore}
            onClick={() => void loadMoreFeed()}
            className="btn-secondary px-6 sm:px-10 py-3 sm:py-4 flex items-center gap-3 disabled:opacity-50"
          >
            <span className="text-base sm:text-lg font-bold">{feedLoadingMore ? "Loading…" : "Load more"}</span>
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}

      {!hideStaticData && !isCommunityFeed && (
        <div className="flex justify-center py-10">
          <button type="button" className="btn-secondary px-10 py-4 flex items-center gap-3 group">
            <span className="text-lg font-bold">{appData.home.loadMoreCta}</span>
            <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-all" />
          </button>
        </div>
      )}

      <section className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
        <h3 className="text-xl font-display font-black">Top 10 Confessions Today</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          {dailyHighlights.map((item, idx) => (
            <div key={item.id} className="bg-white/5 rounded-xl px-4 py-3 flex justify-between">
              <span className="truncate">{idx + 1}. {item.content}</span>
            </div>
          ))}
          {dailyHighlights.length === 0 && <p className="text-white/50">No highlights yet today.</p>}
        </div>
      </section>

      <section className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
        <h3 className="text-xl font-display font-black">Trending (likes + time decay)</h3>
        <div className="flex flex-wrap gap-2">
          {trending.slice(0, 6).map((item) => (
            <span key={item.id} className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full">
              {item.authorName}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {topHashtags.map((tag) => (
            <Link
              key={tag}
              href={`/tag/${encodeURIComponent(tag.replace(/^#/, ""))}`}
              className="text-xs font-bold text-primary/90 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full hover:bg-primary/20"
            >
              {tag}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
