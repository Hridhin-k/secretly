"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, TrendingUp, Bell, MessageSquare, Shield, Settings, LogOut, PlusCircle } from "lucide-react";
import { cn } from "../lib/utils";
import { NewConfessionModal } from "./NewConfessionModal";
import { useAppData } from "../config/site-config-context";
import { CORE_NAV_ITEMS, useHideStaticData } from "../dev/hide-static-data";
import { useAuth } from "../auth/auth-provider";

type SidebarProps = {
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export const Sidebar = ({ mobileOpen, onMobileClose }: SidebarProps) => {
  const appData = useAppData();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();
  const { hideStaticData } = useHideStaticData();
  const navItems = (hideStaticData ? CORE_NAV_ITEMS : appData.sidebar.navItems).filter(
    (item) => item.path !== "/messages" && item.label.toLowerCase() !== "messages",
  );

  const iconMap = { Home, TrendingUp, Bell, MessageSquare, Shield };

  return (
    <>
      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-64 border-r border-border bg-background/50 p-6 backdrop-blur-xl lg:flex lg:flex-col">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(234,135,255,0.4)]">
            <Shield className="text-background w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tighter">Secretly</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const ItemIcon = iconMap[item.icon];

            return (
            <Link
              key={item.path}
              href={item.path}
              className={cn("sidebar-link", pathname === item.path && "active")}
            >
              <ItemIcon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full btn-primary flex items-center justify-center gap-2 py-4"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Whisper</span>
          </button>

          <div className="pt-6 border-t border-border space-y-2">
            <button className="sidebar-link w-full">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
            <button
              onClick={async () => {
                await logout();
                router.replace("/auth");
              }}
              className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-[70] lg:hidden transition-opacity",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <button type="button" className="absolute inset-0 bg-black/55" onClick={onMobileClose} aria-label="Close menu" />
        <aside className="absolute left-0 top-0 flex h-full w-[84vw] max-w-xs flex-col border-r border-border bg-background/95 p-5 backdrop-blur-xl">
          <div className="mb-8 flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <Shield className="h-5 w-5 text-background" />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tighter">Secretly</h1>
          </div>
          <nav className="flex-1 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const ItemIcon = iconMap[item.icon];
              return (
                <Link
                  key={`m-${item.path}`}
                  href={item.path}
                  onClick={onMobileClose}
                  className={cn("sidebar-link", pathname === item.path && "active")}
                >
                  <ItemIcon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="space-y-2 border-t border-border pt-4">
            <button
              onClick={() => {
                setIsModalOpen(true);
                onMobileClose();
              }}
              className="btn-primary flex w-full items-center justify-center gap-2 py-3"
            >
              <PlusCircle className="h-5 w-5" />
              <span>Whisper</span>
            </button>
            <button className="sidebar-link w-full">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
            <button
              onClick={async () => {
                await logout();
                onMobileClose();
                router.replace("/auth");
              }}
              className="sidebar-link w-full text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-[60] border-t border-border bg-background/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <nav className="grid grid-cols-5 gap-1 px-2 pt-2">
          {navItems.slice(0, 4).map((item) => {
            const ItemIcon = iconMap[item.icon];
            const active = pathname === item.path;
            return (
              <Link
                key={`b-${item.path}`}
                href={item.path}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-bold",
                  active ? "bg-primary/10 text-primary" : "text-white/55",
                )}
              >
                <ItemIcon className="h-4 w-4" />
                <span className="mt-1 max-w-full truncate px-1">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-bold text-white"
          >
            <PlusCircle className="h-4 w-4 text-primary" />
            <span className="mt-1">Whisper</span>
          </button>
        </nav>
      </div>

      <NewConfessionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
};
