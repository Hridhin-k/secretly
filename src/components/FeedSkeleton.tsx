"use client";

import React from "react";

export function FeedSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading feed">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-3xl border border-white/5 bg-white/[0.03] p-6 space-y-4 animate-pulse"
        >
          <div className="flex gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-white/10" />
              <div className="h-3 w-24 rounded bg-white/5" />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-3 w-full rounded bg-white/10" />
            <div className="h-3 w-[90%] rounded bg-white/10" />
            <div className="h-3 w-[70%] rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
