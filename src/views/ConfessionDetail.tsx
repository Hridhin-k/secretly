"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ConfessionCard } from "../components/ConfessionCard";
import { ArrowLeft, Smile, Image as ImageIcon, Flag, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useAppData } from "../config/site-config-context";
import { safeAvatarSrc } from "../lib/utils";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { useMockSocial } from "../social/mock-social";
import type { Comment, Confession } from "../types";

export const ConfessionDetail = () => {
  const appData = useAppData();
  const { user } = useAuth();
  const { hideStaticData } = useHideStaticData();
  const {
    confessions,
    myConfessions,
    commentsByConfession,
    createComment,
    reportTarget,
    getReplySuggestions,
    deleteConfession,
  } = useMockSocial();
  const params = useParams();
  const router = useRouter();
  const [commentInput, setCommentInput] = React.useState("");
  const [replyTo, setReplyTo] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [remote, setRemote] = React.useState<{ confession: Confession; comments: Comment[] } | null>(null);
  const [remoteLoading, setRemoteLoading] = React.useState(false);
  const composerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const id = params?.id;
  const confessionId = Array.isArray(id) ? id[0] : id;

  const fromFeed =
    confessionId ? confessions.find((c) => c.id === confessionId) ?? myConfessions.find((c) => c.id === confessionId) : undefined;

  React.useEffect(() => {
    if (!confessionId || fromFeed) {
      if (fromFeed) setRemote(null);
      return;
    }
    let cancelled = false;
    setRemoteLoading(true);
    (async () => {
      try {
        const res = await fetch(`/api/confessions/${confessionId}`);
        const data = (await res.json().catch(() => ({}))) as {
          confession?: Confession;
          comments?: Comment[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.confession) {
          setRemote(null);
          return;
        }
        setRemote({ confession: data.confession, comments: data.comments ?? [] });
      } finally {
        if (!cancelled) setRemoteLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [confessionId, fromFeed]);

  const confession = fromFeed ?? remote?.confession;
  const mergedComments = confessionId ? commentsByConfession[confessionId] : undefined;
  const comments = mergedComments !== undefined ? mergedComments : remote?.comments ?? [];

  const replyTarget = comments.find((c) => c.id === replyTo);

  if (remoteLoading && !confession) {
    return (
      <div className="flex-1 max-w-4xl mx-auto py-6 sm:py-10 px-1 sm:px-4 lg:px-6 space-y-4">
        <div className="h-8 w-40 rounded-lg bg-white/10 animate-pulse" />
        <div className="h-64 rounded-3xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (!confession) {
    return <div className="flex-1 max-w-4xl mx-auto py-6 sm:py-10 px-1 sm:px-4 lg:px-6 text-white/60">Confession not found.</div>;
  }

  const canDelete = Boolean(user && confession.authorId === user.id);

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-6 sm:space-y-8 py-6 sm:py-10 px-1 sm:px-4 lg:px-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white/40 hover:text-white transition-all group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-all" />
          <span className="font-bold uppercase tracking-widest text-xs">Back</span>
        </button>
        {canDelete && (
          <button
            type="button"
            onClick={async () => {
              if (!confirm("Delete this whisper permanently?")) return;
              const ok = await deleteConfession(confession.id);
              if (ok) router.push("/vault");
            }}
            className="flex items-center gap-2 text-xs font-bold text-red-400 hover:text-red-300"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        )}
      </div>

      <ConfessionCard confession={confession} />

      <div className="space-y-6">
        <h3 className="text-2xl font-display font-black tracking-tight">Comments ({comments.length})</h3>

        {user ? (
          <div className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex gap-3 sm:gap-4 items-start">
            <img
              src={safeAvatarSrc(hideStaticData && user ? user.avatar : appData.confessionDetail.composerAvatar)}
              alt=""
              className="w-10 h-10 rounded-xl object-cover border border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 space-y-4">
              {replyTarget && (
                <div className="flex items-center justify-between text-xs bg-secondary/10 border border-secondary/30 rounded-xl px-3 py-2">
                  <span className="text-secondary font-semibold">Replying to {replyTarget.authorName}</span>
                  <button type="button" onClick={() => setReplyTo(undefined)} className="text-white/70 hover:text-white">
                    Cancel
                  </button>
                </div>
              )}
              <textarea
                ref={composerRef}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={replyTarget ? `Reply to ${replyTarget.authorName}...` : "Write a supportive whisper..."}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-primary/50 transition-all min-h-[100px] resize-none"
              />
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button type="button" className="p-2 hover:bg-white/5 rounded-lg transition-all text-white/40 hover:text-primary">
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <button type="button" className="p-2 hover:bg-white/5 rounded-lg transition-all text-white/40 hover:text-primary">
                    <Smile className="w-5 h-5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await createComment({
                      confessionId: confession.id,
                      content: commentInput,
                      parentId: replyTo,
                    });
                    if (!res.ok) {
                      setError(res.error ?? "Failed to post comment.");
                      return;
                    }
                    setCommentInput("");
                    setReplyTo(undefined);
                    setError(null);
                  }}
                  className="btn-primary py-2 px-6 text-sm"
                >
                  {replyTo ? "Post Reply" : "Post Comment"}
                </button>
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              {confession.mood && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {getReplySuggestions(confession.mood).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setCommentInput(s)}
                      className="text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full hover:bg-white/10"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-white/45 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <a href="/auth" className="text-primary font-bold hover:underline">
              Sign in
            </a>{" "}
            to comment on this whisper.
          </p>
        )}

        <div className="space-y-4">
          {comments
            .filter((comment) => !comment.parentId)
            .map((comment, index) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (index + 1) * 0.1 }}
                className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex gap-3 sm:gap-4"
              >
                <img
                  src={safeAvatarSrc(comment.authorAvatar)}
                  className="w-10 h-10 rounded-xl object-cover border border-white/10"
                  referrerPolicy="no-referrer"
                  alt=""
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm">{comment.authorName}</h4>
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{comment.timestamp}</span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed">{comment.content}</p>
                  <div className="flex items-center gap-3 pt-2">
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTo(comment.id);
                          setCommentInput((prev) => (prev.trim() ? prev : `@${comment.authorName} `));
                          setTimeout(() => composerRef.current?.focus(), 0);
                        }}
                        className="text-xs text-secondary"
                      >
                        Reply
                      </button>
                    )}
                    {user && (
                      <button
                        type="button"
                        onClick={() => reportTarget("comment", comment.id, "abusive")}
                        className="text-xs text-red-300 flex items-center gap-1"
                      >
                        <Flag className="w-3 h-3" />
                        Report
                      </button>
                    )}
                  </div>
                  {comments
                    .filter((reply) => reply.parentId === comment.id)
                    .map((reply) => (
                      <div key={reply.id} className="mt-3 ml-2 sm:ml-4 p-3 rounded-xl border border-white/10 bg-white/5">
                        <p className="text-xs text-white/50">
                          {reply.authorName} • {reply.timestamp}
                        </p>
                        <p className="text-sm text-white/80 mt-1">{reply.content}</p>
                      </div>
                    ))}
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
};
