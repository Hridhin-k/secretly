"use client";

import React from "react";
import { Shield, Lock, Mail, ArrowRight, Github, Twitter, Chrome } from "lucide-react";
import { motion } from "motion/react";

export default function Auth() {
  const [isLogin, setIsLogin] = React.useState(true);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute -top-48 -left-48 w-[600px] h-[600px] bg-primary/10 blur-[150px] animate-pulse-slow" />
        <div className="absolute -bottom-48 -right-48 w-[600px] h-[600px] bg-secondary/10 blur-[150px] animate-pulse-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-tertiary/5 blur-[180px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-xl glass rounded-[3rem] p-12 space-y-10 shadow-2xl"
      >
        {/* Logo */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-primary rounded-[1.5rem] flex items-center justify-center shadow-[0_0_40px_rgba(234,135,255,0.4)] animate-float">
            <Shield className="text-background w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-black tracking-tighter">Secretly</h1>
            <p className="text-white/40 font-medium uppercase tracking-widest text-xs">The Digital Confessional</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/10">
          <button 
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${isLogin ? "bg-white text-background shadow-xl" : "text-white/40 hover:text-white/60"}`}
          >
            Login
          </button>
          <button 
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${!isLogin ? "bg-white text-background shadow-xl" : "text-white/40 hover:text-white/60"}`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-white/40 ml-4">Username</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-all" />
                <input 
                  type="text" 
                  placeholder="Choose an anonymous handle..." 
                  className="input-field pl-12"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-white/40 ml-4">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-all" />
              <input 
                type="email" 
                placeholder="your@email.com" 
                className="input-field pl-12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between px-4">
              <label className="text-xs font-black uppercase tracking-widest text-white/40">Password</label>
              {isLogin && <button className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-all">Forgot?</button>}
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-all" />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="input-field pl-12"
              />
            </div>
          </div>

          <button className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 group">
            <span>{isLogin ? "Unlock Your Vault" : "Create Your Vault"}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-all" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <span className="relative z-10 bg-surface px-4 text-[10px] font-black uppercase tracking-widest text-white/20">Or continue with</span>
        </div>

        {/* Social Auth */}
        <div className="grid grid-cols-3 gap-4">
          {[Chrome, Github, Twitter].map((Icon, i) => (
            <button key={i} className="flex items-center justify-center py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all group">
              <Icon className="w-6 h-6 text-white/40 group-hover:text-white transition-all" />
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-white/30 font-medium">
          By continuing, you agree to our <a href="#" className="text-white/60 hover:text-primary transition-all underline underline-offset-4">Privacy Policy</a> and <a href="#" className="text-white/60 hover:text-primary transition-all underline underline-offset-4">Terms of Service</a>.
        </p>
      </motion.div>
    </div>
  );
}
