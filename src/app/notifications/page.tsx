"use client";

import Link from "next/link";
import { useMockSocial } from "../../social/mock-social";

export default function NotificationsPage() {
  const { notifications, markAllNotificationsRead } = useMockSocial();

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-6 py-10 px-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl font-display font-black tracking-tight">Notifications</h1>
        <button
          type="button"
          onClick={() => void markAllNotificationsRead()}
          className="text-sm font-bold text-primary hover:underline"
        >
          Mark all read
        </button>
      </div>
      {notifications.length === 0 ? (
        <p className="text-white/50">You&apos;re all caught up. Comments on your whispers show up here.</p>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`rounded-2xl border px-4 py-3 text-sm ${
                n.read ? "border-white/5 bg-white/[0.02] text-white/50" : "border-primary/20 bg-primary/5 text-white/90"
              }`}
            >
              {n.message}
              <span className="block text-[10px] text-white/30 mt-1">{new Date(n.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href="/" className="inline-block text-sm font-bold text-white/50 hover:text-white">
        ← Back to feed
      </Link>
    </div>
  );
}
