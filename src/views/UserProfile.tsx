"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { UserPlus, UserMinus, Ban, Flag, ShieldCheck } from "lucide-react";
import { ConfessionCard } from "../components/ConfessionCard";
import { safeAvatarSrc } from "../lib/utils";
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
  confessions: Confession[];
  followers: Array<{ id: string; username: string; avatarUrl: string | null }>;
};

export function UserProfile() {
  const params = useParams();
  const router = useRouter();
  const raw = params?.username;
  const username = Array.isArray(raw) ? raw[0] : raw ?? "";
  const [data, setData] = React.useState<ProfilePayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(username)}`, { credentials: "include" });
      const body = (await res.json().catch(() => ({}))) as ProfilePayload & { error?: string };
      if (!res.ok || !body.profile) {
        setError(body.error ?? "Unable to load profile.");
        setData(null);
        return;
      }
      setData(body);
    } finally {
      setLoading(false);
    }
  }, [username]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const action = async (
    path: string,
    method: "POST" | "DELETE" = "POST",
    body?: Record<string, unknown>,
  ) => {
    setPending(true);
    try {
      await fetch(path, {
        method,
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      await refresh();
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 max-w-4xl mx-auto py-6 sm:py-10 px-1 sm:px-4 lg:px-6 space-y-4">
        <div className="h-28 rounded-3xl bg-white/5 animate-pulse" />
        <div className="h-48 rounded-3xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return <div className="flex-1 max-w-4xl mx-auto py-6 sm:py-10 px-1 sm:px-4 lg:px-6 text-white/60">{error ?? "Profile not found."}</div>;
  }

  const p = data.profile;

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-6 sm:space-y-8 py-6 sm:py-10 px-1 sm:px-4 lg:px-6">
      <section className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 flex flex-col md:flex-row gap-4 sm:gap-6 md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={safeAvatarSrc(p.avatarUrl)}
            alt={p.username}
            className="w-20 h-20 rounded-2xl object-cover border border-white/10"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight break-words">{p.username}</h1>
            <p className="text-sm text-white/45">{p.levelLabel}</p>
            <div className="mt-2 text-xs text-white/55 flex gap-4">
              <span>{p.followersCount} followers</span>
              <span>{p.followingCount} following</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!p.isSelf && !p.isBlockedByMe && !p.isBlockingMe && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                void action(
                  `/api/users/${encodeURIComponent(p.username)}/follow`,
                  p.isFollowing ? "DELETE" : "POST",
                )
              }
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-60 flex items-center gap-2"
            >
              {p.isFollowing ? <UserMinus className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {p.isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}
          {!p.isSelf && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                void action(
                  `/api/users/${encodeURIComponent(p.username)}/block`,
                  p.isBlockedByMe ? "DELETE" : "POST",
                )
              }
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-60 flex items-center gap-2"
            >
              <Ban className="w-4 h-4" />
              {p.isBlockedByMe ? "Unblock" : "Block"}
            </button>
          )}
          {!p.isSelf && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                void action(`/api/users/${encodeURIComponent(p.username)}/report`, "POST", {
                  reason: "harassment or abuse",
                })
              }
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-60 flex items-center gap-2"
            >
              <Flag className="w-4 h-4" />
              Report
            </button>
          )}
        </div>
      </section>

      {p.isSelf && data.followers.length > 0 && (
        <section className="glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-display font-black">Followers</h2>
          <div className="space-y-2">
            {data.followers.map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2">
                <div className="flex items-center gap-3">
                  <img
                    src={safeAvatarSrc(f.avatarUrl)}
                    alt={f.username}
                    className="w-8 h-8 rounded-lg object-cover border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-sm font-medium">{f.username}</span>
                </div>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    void action(`/api/users/${encodeURIComponent(f.username)}/remove-follower`, "POST")
                  }
                  className="text-xs text-red-300 hover:text-red-200 disabled:opacity-60"
                >
                  Remove follower
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.isBlockingMe ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-8 text-center text-sm text-white/50">
          You cannot view this profile.
        </p>
      ) : (
        <section className="space-y-6">
          <h2 className="text-2xl font-display font-black tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Confessions
          </h2>
          {data.confessions.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-8 text-center text-sm text-white/50">
              No confessions yet.
            </p>
          ) : (
            <div className="space-y-8">
              {data.confessions.map((c) => (
                <ConfessionCard key={c.id} confession={c} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
