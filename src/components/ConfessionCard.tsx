import React from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, Share2, MoreHorizontal, ShieldCheck } from "lucide-react";
import { Confession } from "../types";
import { cn } from "../lib/utils";
import { ATMOSPHERES } from "../constants";

interface ConfessionCardProps {
  confession: Confession;
}

export const ConfessionCard: React.FC<ConfessionCardProps> = ({ confession }) => {
  return (
    <div className={cn(
      "relative group rounded-3xl p-6 border border-border overflow-hidden transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl",
      ATMOSPHERES[confession.atmosphere]
    )}>
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[100px] pointer-events-none group-hover:bg-primary/20 transition-all duration-700" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img 
              src={confession.authorAvatar} 
              alt={confession.authorName}
              className="w-12 h-12 rounded-2xl object-cover border-2 border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 bg-background p-1 rounded-lg border border-border shadow-lg">
              <ShieldCheck className="w-3 h-3 text-secondary" />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-white/90">{confession.authorName}</h3>
            <p className="text-xs text-white/50 font-medium">{confession.timestamp}</p>
          </div>
        </div>
        <button className="p-2 hover:bg-white/5 rounded-xl transition-all">
          <MoreHorizontal className="w-5 h-5 text-white/40" />
        </button>
      </div>

      {/* Content */}
      <Link to={`/confession/${confession.id}`} className="relative z-10 space-y-4 block">
        <p className="text-lg leading-relaxed text-white/90 font-medium">
          {confession.content}
        </p>

        {confession.image && (
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img 
              src={confession.image} 
              alt="Confession visual" 
              className="w-full aspect-video object-cover hover:scale-105 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {confession.tags.map((tag) => (
            <span key={tag} className="text-xs font-bold text-primary/80 bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 hover:bg-primary/20 transition-all cursor-pointer">
              {tag}
            </span>
          ))}
        </div>
      </Link>

      {/* Footer Actions */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10 relative z-10">
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 group/btn">
            <div className="p-2.5 rounded-full bg-white/5 group-hover/btn:bg-red-500/10 transition-all">
              <Heart className="w-5 h-5 text-white/40 group-hover/btn:text-red-500 transition-all" />
            </div>
            <span className="text-sm font-bold text-white/40 group-hover/btn:text-red-500">{confession.likes}</span>
          </button>
          
          <Link to={`/confession/${confession.id}`} className="flex items-center gap-2 group/btn">
            <div className="p-2.5 rounded-full bg-white/5 group-hover/btn:bg-secondary/10 transition-all">
              <MessageCircle className="w-5 h-5 text-white/40 group-hover/btn:text-secondary transition-all" />
            </div>
            <span className="text-sm font-bold text-white/40 group-hover/btn:text-secondary">{confession.comments}</span>
          </Link>
        </div>

        <button className="flex items-center gap-2 group/btn">
          <div className="p-2.5 rounded-full bg-white/5 group-hover/btn:bg-primary/10 transition-all">
            <Share2 className="w-5 h-5 text-white/40 group-hover/btn:text-primary transition-all" />
          </div>
          <span className="text-sm font-bold text-white/40 group-hover/btn:text-primary">{confession.shares}</span>
        </button>
      </div>

      {/* Viral Badge */}
      {confession.isViral && (
        <div className="absolute top-4 right-16 bg-gradient-to-r from-primary to-secondary text-background text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg transform rotate-12">
          Viral
        </div>
      )}
    </div>
  );
};
