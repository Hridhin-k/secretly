"use client";

import React from "react";
import Link from "next/link";
import { Heart, MessageCircle, Share2, MoreHorizontal, ShieldCheck, Bookmark, Flag, Copy, User, Ban } from "lucide-react";
import { Confession } from "../types";
import { cn, safeAvatarSrc } from "../lib/utils";
import { ATMOSPHERES } from "../constants";
import { useMockSocial } from "../social/mock-social";
import { useAuth } from "../auth/auth-provider";

interface ConfessionCardProps {
  confession: Confession;
}

export const ConfessionCard: React.FC<ConfessionCardProps> = ({ confession }) => {
  const { user } = useAuth();
  const interactive = Boolean(user);
  const { reactToConfession, toggleBookmark, bookmarks, reportTarget, shareConfessionCard, votePoll } = useMockSocial();
  const isBookmarked = bookmarks.includes(confession.id);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [showBlockConfirm, setShowBlockConfirm] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const reactions = confession.reactionCounts ?? {
    like: confession.likes,
    funny: 0,
    relatable: 0,
    controversial: 0,
  };

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onEscape);
    };
  }, [menuOpen]);

  React.useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className={cn(
      "relative group rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-border overflow-hidden transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl",
      ATMOSPHERES[confession.atmosphere]
    )}>
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[100px] pointer-events-none group-hover:bg-primary/20 transition-all duration-700" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6 relative z-10 gap-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img 
              src={safeAvatarSrc(confession.authorAvatar)} 
              alt={confession.authorName}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl object-cover border-2 border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 bg-background p-1 rounded-lg border border-border shadow-lg">
              <ShieldCheck className="w-3 h-3 text-secondary" />
            </div>
          </div>
          <div>
            <Link
              href={`/u/${encodeURIComponent(confession.authorName)}`}
              className="font-bold text-white/90 hover:text-primary transition-colors"
            >
              {confession.authorName}
            </Link>
            <p className="text-xs text-white/50 font-medium">{confession.timestamp}</p>
          </div>
        </div>
        <div className="relative">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="p-2 hover:bg-white/5 rounded-xl transition-all"
          >
            <MoreHorizontal className="w-5 h-5 text-white/40" />
          </button>
          {menuOpen && (
            <div
              ref={menuRef}
              className="absolute right-0 mt-2 w-48 sm:w-52 rounded-xl border border-white/10 bg-background/95 backdrop-blur p-1.5 shadow-2xl z-20"
            >
              <button
                type="button"
                disabled={!interactive}
                onClick={() => {
                  toggleBookmark(confession.id);
                  setToast(isBookmarked ? "Removed from Vault" : "Saved to Vault");
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left hover:bg-white/10 disabled:opacity-40"
              >
                <Bookmark className="w-4 h-4" />
                {isBookmarked ? "Remove from Vault" : "Add to Vault"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(`${window.location.origin}/confession/${confession.id}`);
                  setToast("Link copied");
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left hover:bg-white/10"
              >
                <Copy className="w-4 h-4" />
                Copy link
              </button>
              <Link
                href={`/u/${encodeURIComponent(confession.authorName)}`}
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left hover:bg-white/10"
              >
                <User className="w-4 h-4" />
                View profile
              </Link>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => {
                  setShowBlockConfirm(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left hover:bg-red-500/15 text-red-300 disabled:opacity-40"
              >
                <Ban className="w-4 h-4" />
                Block + report user
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <Link href={`/confession/${confession.id}`} className="relative z-10 space-y-4 block">
        <p className="text-base sm:text-lg leading-relaxed text-white/90 font-medium">
          {confession.content}
        </p>

        {confession.image && (
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img 
              src={confession.image} 
              alt="Confession visual" 
              className="w-full aspect-video object-cover hover:scale-105 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {confession.voiceNoteUrl && (
          <audio controls className="w-full">
            <source src={confession.voiceNoteUrl} />
          </audio>
        )}

        {(confession.category || confession.mood || confession.locationCity || confession.expiresAt) && (
          <div className="text-xs text-white/50 font-medium flex flex-wrap gap-3">
            {confession.category && <span>{confession.category}</span>}
            {confession.mood && <span>Mood: {confession.mood}</span>}
            {confession.locationCity && <span>Near {confession.locationCity}</span>}
            {confession.expiresAt && <span>Expires in 24h</span>}
            {confession.isPrivate && <span className="text-secondary">Vault only</span>}
          </div>
        )}

        {confession.sensitive && (
          <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 px-3 py-2 rounded-xl">
            Sensitive content flagged by safety filters.
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {confession.tags.map((tag) => (
            <span key={tag} className="text-xs font-bold text-primary/80 bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 hover:bg-primary/20 transition-all cursor-pointer">
              {tag}
            </span>
          ))}
        </div>
      </Link>

      {/* Footer Actions */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-white/10 relative z-10">
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          <button
            type="button"
            disabled={!interactive}
            title={!interactive ? "Sign in to react" : undefined}
            onClick={() => interactive && reactToConfession(confession.id, "like")}
            className="flex items-center gap-2 group/btn disabled:opacity-40"
          >
            <div className="p-2 sm:p-2.5 rounded-full bg-white/5 group-hover/btn:bg-red-500/10 transition-all">
              <Heart className="w-5 h-5 text-white/40 group-hover/btn:text-red-500 transition-all" />
            </div>
            <span className="text-sm font-bold text-white/40 group-hover/btn:text-red-500">{reactions.like}</span>
          </button>
          <button
            type="button"
            disabled={!interactive}
            onClick={() => interactive && reactToConfession(confession.id, "funny")}
            className="text-xs font-bold text-white/60 hover:text-white disabled:opacity-40"
          >
            😂 {reactions.funny}
          </button>
          <button
            type="button"
            disabled={!interactive}
            onClick={() => interactive && reactToConfession(confession.id, "relatable")}
            className="text-xs font-bold text-white/60 hover:text-white disabled:opacity-40"
          >
            😢 {reactions.relatable}
          </button>
          <button
            type="button"
            disabled={!interactive}
            onClick={() => interactive && reactToConfession(confession.id, "controversial")}
            className="text-xs font-bold text-white/60 hover:text-white disabled:opacity-40"
          >
            😡 {reactions.controversial}
          </button>
          
          <Link href={`/confession/${confession.id}`} className="flex items-center gap-2 group/btn">
            <div className="p-2 sm:p-2.5 rounded-full bg-white/5 group-hover/btn:bg-secondary/10 transition-all">
              <MessageCircle className="w-5 h-5 text-white/40 group-hover/btn:text-secondary transition-all" />
            </div>
            <span className="text-sm font-bold text-white/40 group-hover/btn:text-secondary">{confession.comments}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
        <button onClick={() => shareConfessionCard(confession)} className="flex items-center gap-2 group/btn">
          <div className="p-2 sm:p-2.5 rounded-full bg-white/5 group-hover/btn:bg-primary/10 transition-all">
            <Share2 className="w-5 h-5 text-white/40 group-hover/btn:text-primary transition-all" />
          </div>
          <span className="text-sm font-bold text-white/40 group-hover/btn:text-primary">{confession.shares}</span>
        </button>
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && toggleBookmark(confession.id)}
          className="p-2 sm:p-2.5 rounded-full bg-white/5 hover:bg-white/10 transition-all disabled:opacity-40"
        >
          <Bookmark className={cn("w-5 h-5", isBookmarked ? "text-primary" : "text-white/40")} />
        </button>
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && reportTarget("confession", confession.id, "inappropriate")}
          className="p-2 sm:p-2.5 rounded-full bg-white/5 hover:bg-red-500/10 transition-all disabled:opacity-40"
        >
          <Flag className="w-5 h-5 text-white/40 hover:text-red-400" />
        </button>
        </div>
      </div>

      {confession.poll && (
        <div className="mt-4 p-4 rounded-2xl border border-white/10 bg-white/5 space-y-3">
          <p className="text-sm font-semibold">{confession.poll.question}</p>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={!interactive}
              onClick={() => interactive && votePoll(confession.id, "yes")}
              className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
            >
              Yes ({confession.poll.yes})
            </button>
            <button
              type="button"
              disabled={!interactive}
              onClick={() => interactive && votePoll(confession.id, "no")}
              className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
            >
              No ({confession.poll.no})
            </button>
          </div>
        </div>
      )}

      {/* Viral Badge */}
      {confession.isViral && (
        <div className="absolute top-4 right-16 bg-gradient-to-r from-primary to-secondary text-background text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg transform rotate-12">
          Viral
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] rounded-full border border-white/15 bg-background/90 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur">
          {toast}
        </div>
      )}

      {showBlockConfirm && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowBlockConfirm(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-background p-5 shadow-2xl">
            <h4 className="text-lg font-display font-black">Block and report user?</h4>
            <p className="mt-2 text-sm text-white/55">
              You will block @{confession.authorName} and send a report for this confession.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBlockConfirm(false)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  reportTarget("confession", confession.id, "inappropriate");
                  await fetch(`/api/users/${encodeURIComponent(confession.authorName)}/block`, {
                    method: "POST",
                    credentials: "include",
                  });
                  setToast("User blocked and reported");
                  setShowBlockConfirm(false);
                }}
                className="rounded-xl bg-red-500/20 border border-red-400/40 px-4 py-2 text-sm font-bold text-red-200 hover:bg-red-500/30"
              >
                Block + report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
