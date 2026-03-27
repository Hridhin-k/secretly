import React from "react";
import { TrendingUp, ArrowRight, Flame } from "lucide-react";
import { TRENDING_WHISPERS } from "../constants";

export const TrendingSidebar = () => {
  return (
    <aside className="w-80 hidden xl:block space-y-6">
      {/* Trending Whispers */}
      <div className="glass rounded-3xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Trending Whispers</h2>
          </div>
          <button className="text-xs font-bold text-primary/60 hover:text-primary transition-all">View All</button>
        </div>

        <div className="space-y-4">
          {TRENDING_WHISPERS.map((whisper, index) => (
            <div key={whisper.id} className="group cursor-pointer flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-all">
              <div className="flex items-center gap-4">
                <span className="text-2xl font-black text-white/10 group-hover:text-primary/20 transition-all">0{index + 1}</span>
                <div>
                  <h3 className="text-sm font-bold text-white/80 group-hover:text-white transition-all">{whisper.text}</h3>
                  <p className="text-[10px] uppercase tracking-widest font-black text-white/30">{whisper.count}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-white/0 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
          ))}
        </div>
      </div>

      {/* Community Challenge */}
      <div className="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 group cursor-pointer">
        <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-all duration-700">
          <Flame className="w-24 h-24 text-primary" />
        </div>
        
        <div className="relative z-10 space-y-4">
          <div className="bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full w-fit">
            Weekly Challenge
          </div>
          <h3 className="text-xl font-bold leading-tight">Share your most embarrassing office moment</h3>
          <p className="text-sm text-white/60">Join 1,240 others who whispered their secrets this week.</p>
          <button className="w-full py-3 bg-white text-background font-bold rounded-2xl hover:bg-primary hover:text-white transition-all">
            Join Now
          </button>
        </div>
      </div>

      {/* Footer Links */}
      <div className="px-6 flex flex-wrap gap-x-4 gap-y-2">
        {["Privacy", "Terms", "Safety", "Help", "About"].map(link => (
          <a key={link} href="#" className="text-[10px] font-bold text-white/20 hover:text-white/40 transition-all uppercase tracking-widest">{link}</a>
        ))}
        <p className="text-[10px] font-bold text-white/10 uppercase tracking-widest mt-2">© 2026 Secretly Inc.</p>
      </div>
    </aside>
  );
};
