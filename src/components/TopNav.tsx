import React from "react";
import { Search, Bell, User, Menu } from "lucide-react";

export const TopNav = () => {
  return (
    <header className="sticky top-0 z-40 w-full h-20 border-b border-border bg-background/50 backdrop-blur-xl flex items-center justify-between px-8">
      <div className="flex items-center gap-4 flex-1 max-w-2xl">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-all" />
          <input 
            type="text" 
            placeholder="Search whispers, secrets, or people..." 
            className="w-full bg-white/5 border border-border rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-medium text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-4">
          <button className="p-3 bg-white/5 border border-border rounded-xl hover:bg-white/10 transition-all relative">
            <Bell className="w-5 h-5 text-white/60" />
            <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(234,135,255,0.8)]" />
          </button>
          
          <button className="flex items-center gap-3 p-1.5 pr-4 bg-white/5 border border-border rounded-2xl hover:bg-white/10 transition-all group">
            <img 
              src="https://picsum.photos/seed/me/100/100" 
              alt="User" 
              className="w-10 h-10 rounded-xl object-cover border border-white/10 group-hover:border-primary/50 transition-all"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <p className="text-xs font-bold text-white/80 group-hover:text-primary transition-all">MidnightGhost</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/30">Lvl 24 Whisperer</p>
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
