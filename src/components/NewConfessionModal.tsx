"use client";

import React from "react";
import { X, Image as ImageIcon, Smile, Hash, Shield, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Atmosphere } from "../types";
import { cn } from "../lib/utils";
import { ATMOSPHERES } from "../constants";

interface NewConfessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewConfessionModal: React.FC<NewConfessionModalProps> = ({ isOpen, onClose }) => {
  const [content, setContent] = React.useState("");
  const [atmosphere, setAtmosphere] = React.useState<Atmosphere>("midnight");

  const atmospheres: { id: Atmosphere; label: string; color: string }[] = [
    { id: "midnight", label: "Midnight", color: "bg-blue-500" },
    { id: "neon", label: "Neon", color: "bg-purple-500" },
    { id: "sunset", label: "Sunset", color: "bg-orange-500" },
    { id: "void", label: "Void", color: "bg-white" },
    { id: "aurora", label: "Aurora", color: "bg-emerald-500" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-xl"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              "relative w-full max-w-2xl rounded-[3rem] border border-white/10 p-10 shadow-2xl transition-all duration-700",
              ATMOSPHERES[atmosphere]
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-black tracking-tight">Whisper a Secret</h2>
                  <p className="text-xs text-white/40 font-black uppercase tracking-widest">Anonymous & Encrypted</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all"
              >
                <X className="w-6 h-6 text-white/40" />
              </button>
            </div>

            {/* Input Area */}
            <div className="space-y-6">
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind? Share it secretly..."
                className="w-full h-48 bg-transparent border-none focus:ring-0 text-2xl font-medium placeholder:text-white/20 resize-none"
              />

              {/* Atmosphere Selection */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Choose Atmosphere</label>
                <div className="flex flex-wrap gap-4">
                  {atmospheres.map((atm) => (
                    <button
                      key={atm.id}
                      onClick={() => setAtmosphere(atm.id)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2 rounded-xl border transition-all group",
                        atmosphere === atm.id 
                          ? "bg-white/10 border-white/40 shadow-lg" 
                          : "bg-white/5 border-white/5 hover:bg-white/10"
                      )}
                    >
                      <div className={cn("w-3 h-3 rounded-full shadow-lg", atm.color)} />
                      <span className={cn(
                        "text-sm font-bold transition-all",
                        atmosphere === atm.id ? "text-white" : "text-white/40 group-hover:text-white/60"
                      )}>
                        {atm.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex items-center justify-between pt-8 border-t border-white/10">
                <div className="flex items-center gap-2">
                  {[ImageIcon, Smile, Hash, Shield].map((Icon, i) => (
                    <button key={i} className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-primary/50 transition-all group">
                      <Icon className="w-5 h-5 text-white/40 group-hover:text-primary transition-all" />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/20">Character Limit</p>
                    <p className={cn(
                      "text-sm font-bold",
                      content.length > 280 ? "text-red-400" : "text-white/60"
                    )}>
                      {content.length} / 280
                    </p>
                  </div>
                  
                  <button 
                    disabled={!content.trim() || content.length > 280}
                    className="btn-primary px-10 py-4 flex items-center gap-3 disabled:opacity-50 disabled:scale-100 group"
                  >
                    <span className="text-lg">Whisper</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-all" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
