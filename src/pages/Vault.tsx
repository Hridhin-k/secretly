import React from "react";
import { Shield, Lock, Settings, Bell, Heart, MessageCircle, Share2, MoreHorizontal, ShieldCheck, ArrowRight, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export const Vault = () => {
  const [isLocked, setIsLocked] = React.useState(true);

  return (
    <div className="flex-1 max-w-5xl mx-auto space-y-12 py-12 px-8">
      {/* Profile Header */}
      <div className="relative rounded-[3rem] p-12 overflow-hidden bg-gradient-to-br from-surface to-background border border-white/5">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="relative group">
            <div className="absolute -inset-4 bg-gradient-to-r from-primary to-secondary rounded-[2.5rem] opacity-20 blur-2xl group-hover:opacity-40 transition-all duration-700" />
            <img 
              src="https://picsum.photos/seed/me/200/200" 
              alt="Profile" 
              className="relative w-40 h-40 rounded-[2rem] object-cover border-4 border-background shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-2 -right-2 bg-primary p-3 rounded-2xl border-4 border-background shadow-xl">
              <ShieldCheck className="w-6 h-6 text-background" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <h1 className="text-5xl font-display font-black tracking-tighter">MidnightGhost</h1>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full w-fit mx-auto md:mx-0">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Anonymous Mode Active</span>
              </div>
            </div>
            
            <p className="text-lg text-white/50 font-medium max-w-xl">
              Whispering secrets since 2024. Level 24 Soul. I believe in the power of silence and the beauty of hidden truths.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 pt-4">
              {[
                { label: "Whispers", value: "124", icon: MessageCircle },
                { label: "Hearts", value: "8.2k", icon: Heart },
                { label: "Followers", value: "450", icon: Star },
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-3 group cursor-pointer">
                  <div className="p-2 bg-white/5 rounded-xl group-hover:bg-primary/10 transition-all">
                    <stat.icon className="w-4 h-4 text-white/40 group-hover:text-primary transition-all" />
                  </div>
                  <div>
                    <p className="text-xl font-display font-black tracking-tight">{stat.value}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/20">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            <button className="btn-primary flex items-center justify-center gap-2">
              <Settings className="w-5 h-5" />
              <span>Edit Profile</span>
            </button>
            <button className="btn-secondary flex items-center justify-center gap-2">
              <Share2 className="w-5 h-5" />
              <span>Share Vault</span>
            </button>
          </div>
        </div>
      </div>

      {/* Vault Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center border border-secondary/20">
              <Shield className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h2 className="text-3xl font-display font-black tracking-tight">Your Private Vault</h2>
              <p className="text-sm text-white/40 font-medium uppercase tracking-widest">End-to-end encrypted secrets</p>
            </div>
          </div>

          <button 
            onClick={() => setIsLocked(!isLocked)}
            className={cn(
              "flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all",
              isLocked ? "bg-secondary text-background shadow-[0_0_20px_rgba(0,238,252,0.3)]" : "bg-white/5 text-white border border-white/10"
            )}
          >
            {isLocked ? <Lock className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            <span>{isLocked ? "Unlock Vault" : "Lock Vault"}</span>
          </button>
        </div>

        {isLocked ? (
          <div className="relative h-96 rounded-[3rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center space-y-6 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
            
            <div className="relative z-10 p-8 bg-white/5 rounded-full border border-white/10 animate-float">
              <Lock className="w-16 h-16 text-secondary/40" />
            </div>
            
            <div className="relative z-10 text-center space-y-2">
              <h3 className="text-2xl font-bold">Vault is Locked</h3>
              <p className="text-white/40 max-w-xs mx-auto">Enter your master key to view your saved whispers and private drafts.</p>
            </div>

            <button 
              onClick={() => setIsLocked(false)}
              className="relative z-10 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-secondary/50 transition-all font-bold"
            >
              Enter Master Key
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-3xl p-6 space-y-4 group cursor-pointer hover:border-secondary/50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-secondary rounded-full" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Private Whisper</span>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-white/20 group-hover:text-white transition-all" />
                </div>
                <p className="text-lg font-medium text-white/80 leading-relaxed">
                  This is a private secret that only I can see. It's safe here in the vault.
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="text-xs text-white/30 font-bold">Saved 2 days ago</span>
                  <div className="flex items-center gap-2 text-secondary text-xs font-bold group-hover:translate-x-1 transition-all">
                    <span>View Detail</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Security Settings */}
      <div className="glass rounded-[3rem] p-10 space-y-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-3xl font-display font-black tracking-tight">Security & Privacy</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
              <div className="space-y-1">
                <h4 className="font-bold group-hover:text-primary transition-all">Two-Factor Authentication</h4>
                <p className="text-xs text-white/40">Add an extra layer of security to your vault.</p>
              </div>
              <div className="w-12 h-6 bg-primary/20 rounded-full relative p-1">
                <div className="absolute right-1 top-1 w-4 h-4 bg-primary rounded-full" />
              </div>
            </div>

            <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
              <div className="space-y-1">
                <h4 className="font-bold group-hover:text-primary transition-all">Anonymous Mode</h4>
                <p className="text-xs text-text-muted">Hide your profile from global search results.</p>
              </div>
              <div className="w-12 h-6 bg-white/10 rounded-full relative p-1">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white/40 rounded-full" />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
              <div className="space-y-1">
                <h4 className="font-bold group-hover:text-primary transition-all">Auto-Lock Vault</h4>
                <p className="text-xs text-white/40">Lock vault after 5 minutes of inactivity.</p>
              </div>
              <div className="w-12 h-6 bg-primary/20 rounded-full relative p-1">
                <div className="absolute right-1 top-1 w-4 h-4 bg-primary rounded-full" />
              </div>
            </div>

            <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
              <div className="space-y-1">
                <h4 className="font-bold group-hover:text-primary transition-all">Incognito Whispering</h4>
                <p className="text-xs text-white/40">Don't save history of whispers you view.</p>
              </div>
              <div className="w-12 h-6 bg-white/10 rounded-full relative p-1">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white/40 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Star = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
