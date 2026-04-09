"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Bell, Menu } from "lucide-react";
import { useAppData } from "../config/site-config-context";
import { safeAvatarSrc } from "../lib/utils";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { useMockSocial } from "../social/mock-social";

export const TopNav = () => {
  const router = useRouter();
  const pathname = usePathname();
  const appData = useAppData();
  const { user } = useAuth();
  const { hideStaticData } = useHideStaticData();
  const { notifications, markAllNotificationsRead } = useMockSocial();
  const displayUser = hideStaticData ? user! : (user ?? appData.topNav.currentUser);
  const displayName = "username" in displayUser ? displayUser.username : displayUser.name;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [searchQ, setSearchQ] = React.useState("");

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    setSearchQ(q);
  }, [pathname]);

  const runSearch = () => {
    const t = searchQ.trim();
    router.push(t ? `/?q=${encodeURIComponent(t)}` : "/");
  };

  return (
    <header className="sticky top-0 z-40 w-full h-20 border-b border-border bg-background/50 backdrop-blur-xl flex items-center justify-between px-8">
      <div className="flex items-center gap-4 flex-1 max-w-2xl">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-all" />
          <input
            type="search"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
            placeholder={hideStaticData ? "Search…" : appData.topNav.searchPlaceholder}
            className="w-full bg-white/5 border border-border rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-medium text-sm"
            aria-label="Search whispers"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/notifications"
            onClick={() => void markAllNotificationsRead()}
            className="p-3 bg-white/5 border border-border rounded-xl hover:bg-white/10 transition-all relative"
          >
            <Bell className="w-5 h-5 text-white/60" />
            {unreadCount > 0 && <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(234,135,255,0.8)]" />}
          </Link>
          
          <button
            type="button"
            onClick={() => router.push(`/u/${encodeURIComponent(displayName)}`)}
            className="flex items-center gap-3 p-1.5 pr-4 bg-white/5 border border-border rounded-2xl hover:bg-white/10 transition-all group"
          >
            <img 
              src={safeAvatarSrc(displayUser.avatar)}
              alt="User" 
              className="w-10 h-10 rounded-xl object-cover border border-white/10 group-hover:border-primary/50 transition-all"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <p className="text-xs font-bold text-white/80 group-hover:text-primary transition-all">{displayName}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/30">{displayUser.levelLabel}</p>
            </div>
          </button>
        </div>

        <button className="md:hidden p-3 bg-white/5 border border-border rounded-xl hover:bg-white/10 transition-all">
          <Menu className="w-6 h-6 text-white/60" />
        </button>
      </div>
    </header>
  );
};
