"use client";

import React from "react";
import { ConfessionCard } from "../components/ConfessionCard";
import { MOCK_CONFESSIONS } from "../constants";
import { Sparkles, Filter, ChevronDown } from "lucide-react";
import { motion } from "motion/react";

export default function Home() {
  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-10 py-10 px-6">
      {/* Hero Section */}
      <section className="relative rounded-3xl p-10 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-white/5">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/20 blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 w-fit px-4 py-2 rounded-full backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-white/60">New Viral Whispers</span>
          </div>
          
          <h1 className="text-5xl font-display font-black tracking-tighter leading-none">
            What's your <span className="text-primary italic">deepest</span> secret?
          </h1>
          
          <p className="text-lg text-white/50 max-w-xl font-medium">
            Join thousands of anonymous souls sharing their most intimate thoughts, regrets, and moments.
          </p>

          <div className="flex items-center gap-4 pt-4">
            <button className="btn-primary px-8 py-4 text-lg">Post a Secret</button>
            <button className="btn-secondary px-8 py-4 text-lg">Explore Trends</button>
          </div>
        </div>
      </section>

      {/* Feed Filter */}
      <div className="flex items-center justify-between sticky top-24 z-30 bg-background/80 backdrop-blur-xl py-4 border-b border-white/5">
        <div className="flex items-center gap-8">
          {["For You", "Following", "Global", "Viral"].map((tab, i) => (
            <button 
              key={tab} 
              className={`text-sm font-bold tracking-tight transition-all relative ${i === 0 ? "text-primary" : "text-white/40 hover:text-white/60"}`}
            >
              {tab}
              {i === 0 && <div className="absolute -bottom-5 left-0 w-full h-1 bg-primary rounded-full shadow-[0_0_10px_rgba(234,135,255,0.8)]" />}
            </button>
          ))}
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-bold text-white/60">
          <Filter className="w-4 h-4" />
          <span>Filter</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Confessions Feed */}
      <div className="space-y-8">
        {MOCK_CONFESSIONS.map((confession, index) => (
          <motion.div
            key={confession.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <ConfessionCard confession={confession} />
          </motion.div>
        ))}
      </div>

      {/* Load More */}
      <div className="flex justify-center py-10">
        <button className="btn-secondary px-10 py-4 flex items-center gap-3 group">
          <span className="text-lg font-bold">Load More Whispers</span>
          <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-all" />
        </button>
      </div>
    </div>
  );
}
