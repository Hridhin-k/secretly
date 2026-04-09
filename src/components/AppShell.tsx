"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { TrendingSidebar } from "./TrendingSidebar";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../auth/auth-provider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const isAuthPage = pathname === "/auth";
  const isPublicConfession = pathname?.startsWith("/confession/");
  const isPublicUserPage = pathname?.startsWith("/u/");

  React.useEffect(() => {
    if (isLoading) return;

    if (!user && !isAuthPage && !isPublicConfession && !isPublicUserPage) {
      router.replace("/auth");
      return;
    }

    if (user && isAuthPage) {
      router.replace("/");
    }
  }, [isLoading, isAuthPage, isPublicConfession, isPublicUserPage, pathname, router, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <p className="text-white/60 text-sm uppercase tracking-widest font-bold">Loading session...</p>
      </div>
    );
  }

  if (!user && !isAuthPage && !isPublicConfession && !isPublicUserPage) {
    return null;
  }

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (!user && (isPublicConfession || isPublicUserPage)) {
    return (
      <div className="min-h-screen bg-background text-white selection:bg-primary/30 selection:text-primary">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between">
          <span className="font-display font-black text-lg tracking-tight">Secretly</span>
          <a href="/auth" className="text-sm font-bold text-primary hover:underline">
            Sign in
          </a>
        </header>
        <main className="max-w-4xl mx-auto">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-white selection:bg-primary/30 selection:text-primary">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        <TopNav />
        <div className="flex-1 flex gap-8 p-8 overflow-x-hidden">
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
          <TrendingSidebar />
        </div>
      </main>
    </div>
  );
}
