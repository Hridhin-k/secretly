"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { MOCK_CONFESSIONS } from "../../../constants";
import { ConfessionCard } from "../../../components/ConfessionCard";
import { ArrowLeft, Send, Smile, Image as ImageIcon } from "lucide-react";
import { motion } from "motion/react";

export default function ConfessionDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const confession = MOCK_CONFESSIONS.find(c => c.id === id) || MOCK_CONFESSIONS[0];

  return (
    <div className="flex-1 max-w-4xl mx-auto space-y-8 py-10 px-6">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-white/40 hover:text-white transition-all group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-all" />
        <span className="font-bold uppercase tracking-widest text-xs">Back to Feed</span>
      </button>

      <ConfessionCard confession={confession} />

      <div className="space-y-6">
        <h3 className="text-2xl font-display font-black tracking-tight">Comments ({confession.comments})</h3>
        
        {/* Comment Input */}
        <div className="glass rounded-3xl p-6 flex gap-4 items-start">
          <img 
            src="https://picsum.photos/seed/me/100/100" 
            className="w-10 h-10 rounded-xl object-cover border border-white/10"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 space-y-4">
            <textarea 
              placeholder="Write a supportive whisper..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-primary/50 transition-all min-h-[100px] resize-none"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-white/5 rounded-lg transition-all text-white/40 hover:text-primary">
                  <ImageIcon className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-white/5 rounded-lg transition-all text-white/40 hover:text-primary">
                  <Smile className="w-5 h-5" />
                </button>
              </div>
              <button className="btn-primary py-2 px-6 text-sm">Post Comment</button>
            </div>
          </div>
        </div>

        {/* Mock Comments */}
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-3xl p-6 flex gap-4"
            >
              <img 
                src={`https://picsum.photos/seed/commenter${i}/100/100`} 
                className="w-10 h-10 rounded-xl object-cover border border-white/10"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">AnonymousSoul_{i}</h4>
                  <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{i}h ago</span>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">
                  {i === 1 ? "Don't be so hard on yourself. We all have moments like this. Sending love! ❤️" : 
                   i === 2 ? "This is actually so relatable. I thought I was the only one!" : 
                   "Thank you for sharing this. It takes courage to be this honest."}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
