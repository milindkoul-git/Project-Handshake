"use client";

import React from 'react';
import { ShieldAlert, Lock } from 'lucide-react';

export const BlackoutOverlay = () => {
  return (
    <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center border-2 border-rose-500/50 rounded-xl animate-in fade-in duration-500">
      <div className="relative mb-4">
        <ShieldAlert size={48} className="text-rose-500 animate-pulse" />
        <Lock size={16} className="absolute bottom-0 right-0 text-white bg-rose-600 rounded-full p-0.5" />
      </div>
      <h2 className="text-xl font-black text-white italic uppercase tracking-tighter">Signal Severed</h2>
      <p className="text-[9px] font-mono text-rose-400 uppercase tracking-[0.3em] mt-2">Protocol SIGMA-9 Active</p>
      
      <div className="mt-6 w-32 h-1 bg-rose-500/20 rounded-full overflow-hidden">
        <div className="h-full bg-rose-500 animate-[shimmer_2s_infinite]" />
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};