"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, TrendingUp, Bell, MessageSquare, Shield, Settings, LogOut, PlusCircle } from "lucide-react";
import { cn } from "../lib/utils";
import { NewConfessionModal } from "./NewConfessionModal";

export const Sidebar = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const pathname = usePathname();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: TrendingUp, label: "Trending", path: "/trending" },
    { icon: Bell, label: "Notifications", path: "/notifications" },
    { icon: MessageSquare, label: "Messages", path: "/messages" },
    { icon: Shield, label: "Vault", path: "/vault" },
  ];

  return (
    <>
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-border bg-background/50 backdrop-blur-xl z-50 flex flex-col p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(234,135,255,0.4)]">
            <Shield className="text-background w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tighter">Secretly</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "sidebar-link",
                pathname === item.path && "active"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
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
            <button className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <NewConfessionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
};
