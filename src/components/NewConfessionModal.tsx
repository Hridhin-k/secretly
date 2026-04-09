"use client";

import React from "react";
import { X, Image as ImageIcon, Smile, Hash, Shield, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Atmosphere, ConfessionCategory } from "../types";
import { cn } from "../lib/utils";
import { ATMOSPHERES } from "../constants";
import { useHideStaticData } from "../dev/hide-static-data";
import { useAppData } from "../config/site-config-context";
import { useMockSocial } from "../social/mock-social";

const CODE_ATMOSPHERES: { id: Atmosphere; label: string; color: string }[] = [
  { id: "midnight", label: "Midnight", color: "bg-blue-500" },
  { id: "neon", label: "Neon", color: "bg-purple-500" },
  { id: "sunset", label: "Sunset", color: "bg-orange-500" },
  { id: "void", label: "Void", color: "bg-white" },
  { id: "aurora", label: "Aurora", color: "bg-emerald-500" },
];

interface NewConfessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewConfessionModal: React.FC<NewConfessionModalProps> = ({ isOpen, onClose }) => {
  const { hideStaticData } = useHideStaticData();
  const appData = useAppData();
  const { createConfession } = useMockSocial();
  const [content, setContent] = React.useState("");
  const [atmosphere, setAtmosphere] = React.useState<Atmosphere>("midnight");
  const [category, setCategory] = React.useState<ConfessionCategory>("Love");
  const [city, setCity] = React.useState("");
  const [pollQuestion, setPollQuestion] = React.useState("");
  const [disappearing24h, setDisappearing24h] = React.useState(false);
  const [vaultOnly, setVaultOnly] = React.useState(false);
  const [voiceNoteUrl, setVoiceNoteUrl] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const ta = panelRef.current?.querySelector("textarea");
    window.setTimeout(() => (ta as HTMLTextAreaElement | undefined)?.focus(), 50);
  }, [isOpen]);

  const atmospheres = (
    hideStaticData || appData.newConfession.atmospheres.length === 0
      ? CODE_ATMOSPHERES
      : appData.newConfession.atmospheres
  ) as { id: Atmosphere; label: string; color: string }[];

  const handleSubmit = async () => {
    const result = await createConfession({
      content,
      atmosphere,
      category,
      city,
      pollQuestion,
      disappearing24h,
      vaultOnly,
      voiceNoteUrl,
    });
    if (!result.ok) {
      setError(result.error ?? "Unable to post confession.");
      return;
    }
    setContent("");
    setPollQuestion("");
    setCity("");
    setVoiceNoteUrl(undefined);
    setDisappearing24h(false);
    setVaultOnly(false);
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-2 sm:p-4 lg:p-6 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-xl"
          />
          
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="whisper-dialog-title"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              "relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-[1.5rem] sm:rounded-[3rem] border border-white/10 p-4 sm:p-6 lg:p-10 shadow-2xl transition-all duration-700",
              ATMOSPHERES[atmosphere],
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5 sm:mb-8">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-xl sm:rounded-2xl flex items-center justify-center border border-white/10">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 id="whisper-dialog-title" className="text-xl sm:text-2xl font-display font-black tracking-tight">
                    Whisper a Secret
                  </h2>
                  <p className="text-xs text-white/40 font-black uppercase tracking-widest">Anonymous & Encrypted</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2.5 sm:p-3 bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl hover:bg-white/10 transition-all"
              >
                <X className="w-6 h-6 text-white/40" />
              </button>
            </div>

            {/* Input Area */}
            <div className="space-y-5 sm:space-y-6">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/45 px-2 pb-2">
                  Post visibility
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVaultOnly(false)}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-bold transition-all",
                      !vaultOnly
                        ? "bg-primary/25 border border-primary/40 text-white"
                        : "bg-white/5 border border-white/10 text-white/60 hover:text-white/80",
                    )}
                  >
                    Community feed
                  </button>
                  <button
                    type="button"
                    onClick={() => setVaultOnly(true)}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-bold transition-all",
                      vaultOnly
                        ? "bg-secondary/20 border border-secondary/40 text-white"
                        : "bg-white/5 border border-white/10 text-white/60 hover:text-white/80",
                    )}
                  >
                    Vault only
                  </button>
                </div>
              </div>

              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind? Share it secretly..."
                className="w-full h-28 sm:h-40 lg:h-44 bg-transparent border-none focus:ring-0 text-lg sm:text-2xl font-medium placeholder:text-white/20 resize-none"
              />

              {/* Atmosphere Selection */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Choose Atmosphere</label>
                <div className="flex flex-wrap gap-2 sm:gap-4">
                  {atmospheres.map((atm) => (
                    <button
                      key={atm.id}
                      onClick={() => setAtmosphere(atm.id)}
                      className={cn(
                        "flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-xl border transition-all group",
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ConfessionCategory)}
                  className="input-field bg-white/5"
                >
                  {["Love", "Work", "Friends", "Dark secrets"].map((c) => (
                    <option key={c} value={c} className="bg-surface">
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City (optional)"
                  className="input-field bg-white/5"
                />
                <input
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Poll question (optional)"
                  className="input-field bg-white/5 md:col-span-2"
                />
                <label className="input-field bg-white/5 md:col-span-2 cursor-pointer flex items-center justify-between">
                  <span className="text-sm text-white/70">Upload voice confession (optional)</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setVoiceNoteUrl(URL.createObjectURL(file));
                    }}
                  />
                </label>
                <label className="flex items-center gap-3 text-sm text-white/70 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={disappearing24h}
                    onChange={(e) => setDisappearing24h(e.target.checked)}
                  />
                  Disappearing confession (auto-delete in 24h)
                </label>
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}

              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-5 sm:pt-8 border-t border-white/10">
                <div className="flex items-center gap-2 order-2 sm:order-1">
                  {[ImageIcon, Smile, Hash, Shield].map((Icon, i) => (
                    <button key={i} className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-primary/50 transition-all group">
                      <Icon className="w-5 h-5 text-white/40 group-hover:text-primary transition-all" />
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 order-1 sm:order-2">
                  <div className="text-right">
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
                    onClick={handleSubmit}
                    className="btn-primary px-6 sm:px-10 py-3 sm:py-4 flex items-center gap-2 sm:gap-3 disabled:opacity-50 disabled:scale-100 group"
                  >
                    <span className="text-base sm:text-lg">Whisper</span>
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
