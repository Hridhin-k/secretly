"use client";

import React from "react";
import { TrendingUp, Flame, Star, MessageCircle, Heart, ArrowUpRight, Search } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

const TRENDING_TOPICS = [
  { id: "1", title: "Midnight Regrets", whispers: "12.4k", color: "from-blue-500/20 to-purple-500/20", icon: Star, size: "large" },
  { id: "2", title: "Office Secrets", whispers: "8.2k", color: "from-orange-500/20 to-red-500/20", icon: Flame, size: "small" },
  { id: "3", title: "Love Letters", whispers: "5.1k", color: "from-pink-500/20 to-rose-500/20", icon: Heart, size: "medium" },
  { id: "4", title: "Urban Dreams", whispers: "3.9k", color: "from-emerald-500/20 to-teal-500/20", icon: Star, size: "small" },
  { id: "5", title: "Coffee Crimes", whispers: "2.8k", color: "from-amber-500/20 to-orange-500/20", icon: MessageCircle, size: "medium" },
  { id: "6", title: "Night Owls", whispers: "1.5k", color: "from-indigo-500/20 to-blue-500/20", icon: Star, size: "small" },
];

export default function Trending() {
  return (
    <div className="flex-1 max-w-6xl mx-auto space-y-12 py-12 px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-primary/10 w-fit px-4 py-2 rounded-full border border-primary/20">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-widest text-primary">Viral Trends</span>
          </div>
          <h1 className="text-6xl font-display font-black tracking-tighter leading-none">
            What's the world <br /> <span className="text-secondary italic">whispering</span> about?
          </h1>
        </div>

        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-secondary transition-all" />
          <input 
            type="text" 
            placeholder="Search trends..." 
            className="w-full bg-white/5 border border-border rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-secondary/50 focus:bg-white/10 transition-all font-medium text-sm"
          />
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TRENDING_TOPICS.map((topic, index) => (
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "group relative rounded-[2.5rem] p-8 overflow-hidden border border-white/5 cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl",
              topic.size === "large" ? "md:col-span-2 md:row-span-2" : "",
              topic.size === "medium" ? "md:row-span-2" : "",
              `bg-gradient-to-br ${topic.color}`
            )}
          >
            {/* Background Icon */}
            <div className="absolute -top-12 -right-12 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
              <topic.icon className="w-48 h-48 text-white" />
            </div>

            <div className="relative z-10 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-all">
                  <topic.icon className="w-6 h-6 text-white" />
                </div>
                <ArrowUpRight className="w-6 h-6 text-white/20 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
              </div>

              <div className="space-y-2">
                <h3 className={cn(
                  "font-display font-black tracking-tight group-hover:text-white transition-all",
                  topic.size === "large" ? "text-5xl" : "text-2xl"
                )}>
                  {topic.title}
                </h3>
                <p className="text-sm font-bold text-white/40 uppercase tracking-widest group-hover:text-white/60 transition-all">
                  {topic.whispers} whispers this week
                </p>
              </div>

              {topic.size === "large" && (
                <div className="flex items-center gap-4 pt-8">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map(i => (
                      <img 
                        key={i}
                        src={`https://picsum.photos/seed/${topic.id}${i}/100/100`} 
                        className="w-10 h-10 rounded-full border-2 border-background object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                  </div>
                  <p className="text-xs font-bold text-white/60">+ 1,240 active whisperers</p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Whispers", value: "1.2M+", icon: MessageCircle, color: "text-primary" },
          { label: "Active Souls", value: "840k", icon: Star, color: "text-secondary" },
          { label: "Secrets Shared", value: "450k", icon: Heart, color: "text-tertiary" },
          { label: "Vaults Locked", value: "120k", icon: Star, color: "text-orange-400" },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-3xl p-8 space-y-4 hover:bg-white/5 transition-all group">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 group-hover:scale-110 transition-all", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/30">{stat.label}</p>
              <h4 className="text-3xl font-display font-black tracking-tight">{stat.value}</h4>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
