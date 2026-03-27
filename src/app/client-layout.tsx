"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "../components/Sidebar";
import { TopNav } from "../components/TopNav";
import { TrendingSidebar } from "../components/TrendingSidebar";
import { motion, AnimatePresence } from "motion/react";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/auth";

  if (isAuthPage) return <>{children}</>;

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
