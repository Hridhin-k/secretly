"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ConfessionCard } from "../../../components/ConfessionCard";
import { useMockSocial } from "../../../social/mock-social";

export default function TagPage() {
  const params = useParams();
  const raw = params?.tag;
  const tagParam = Array.isArray(raw) ? raw[0] : raw ?? "";
  const normalized = tagParam.startsWith("#") ? tagParam : `#${tagParam}`;
  const { confessions, feedLoading } = useMockSocial();

  const list = React.useMemo(
    () => confessions.filter((c) => c.tags.some((t) => t.toLowerCase() === normalized.toLowerCase())),
    [confessions, normalized],
  );

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-8 py-10 px-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-primary/80">Tag</p>
          <h1 className="text-4xl font-display font-black tracking-tight">{normalized}</h1>
          <p className="text-sm text-white/45 mt-2">From whispers currently in your feed.</p>
        </div>
        <Link href="/" className="text-sm font-bold text-white/50 hover:text-white">
          ← Home
        </Link>
      </div>

      {feedLoading && <p className="text-white/45 text-sm">Loading…</p>}
      {!feedLoading && list.length === 0 && (
        <p className="text-white/45 text-sm">No whispers with this tag in your loaded feed. Try Load more on Home.</p>
      )}
      <div className="space-y-8">
        {list.map((c) => (
          <ConfessionCard key={c.id} confession={c} />
        ))}
      </div>
    </div>
  );
}
