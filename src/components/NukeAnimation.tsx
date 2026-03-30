"use client";

import React, { useEffect, useState } from 'react';
import { Bomb, ShieldAlert, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NukeAnimationProps {
  onComplete: () => void;
}

export const NukeAnimation = ({ onComplete }: NukeAnimationProps) => {
  const [phase, setPhase] = useState<'falling' | 'impact' | 'kidding' | 'restoring'>('falling');

  useEffect(() => {
    if (phase === 'falling') {
      const timer = setTimeout(() => setPhase('impact'), 2500);
      return () => clearTimeout(timer);
    }
    if (phase === 'impact') {
      const timer = setTimeout(() => setPhase('kidding'), 2000);
      return () => clearTimeout(timer);
    }
    if (phase === 'kidding') {
      const timer = setTimeout(() => setPhase('restoring'), 3000);
      return () => clearTimeout(timer);
    }
    if (phase === 'restoring') {
      const timer = setTimeout(onComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  return (
    <div className="fixed inset-0 z-[300] bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Static Noise Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://media.giphy.com/media/oEI9uWUqnW3CeEnwL6/giphy.gif')] bg-repeat" />

      {phase === 'falling' && (
        <div className="relative flex flex-col items-center animate-in slide-in-from-top-[500px] duration-[2000ms] ease-in">
          <div className="p-6 rounded-full bg-rose-600 shadow-[0_0_50px_#e11d48] animate-pulse">
            <Bomb size={120} className="text-white" />
          </div>
          <div className="mt-8 space-y-2 text-center">
            <h2 className="text-4xl font-black text-rose-500 uppercase italic tracking-tighter animate-bounce">
              Orbital Strike Initiated
            </h2>
            <p className="text-[10px] font-mono text-rose-400/50 uppercase tracking-[0.5em]">
              Target: ALL ACTIVE NODES // Sector: GLOBAL
            </p>
          </div>
          {/* Falling Streak */}
          <div className="absolute top-[-1000px] left-1/2 -translate-x-1/2 w-1 h-[1000px] bg-gradient-to-t from-rose-500 to-transparent" />
        </div>
      )}

      {phase === 'impact' && (
        <div className="absolute inset-0 bg-white animate-in fade-in duration-100 flex items-center justify-center">
          <div className="text-black text-9xl font-black italic tracking-tighter animate-ping">
            BOOM
          </div>
          {/* Screen Shake Effect is handled by the parent container if needed, but we'll use a simple flash */}
          <div className="absolute inset-0 bg-rose-500/20 animate-pulse" />
        </div>
      )}

      {phase === 'kidding' && (
        <div className="text-center space-y-8 animate-in zoom-in duration-500">
          <h1 className="text-8xl md:text-9xl font-black text-white tracking-tighter uppercase italic">
            JUST <span className="text-primary">KIDDING!</span>
          </h1>
          <div className="flex items-center justify-center gap-4">
            <Zap className="text-amber-400 animate-spin-slow" size={32} />
            <p className="text-xl font-bold text-slate-400 uppercase tracking-widest">
              Restoring System Integrity...
            </p>
          </div>
        </div>
      )}

      {phase === 'restoring' && (
        <div className="flex flex-col items-center gap-4 animate-out fade-out duration-1000">
          <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-primary animate-[progress_1s_ease-in-out_infinite]" style={{ width: '100%' }} />
          </div>
          <p className="text-[10px] font-mono text-primary uppercase tracking-[0.5em]">
            Re-establishing Uplinks
          </p>
        </div>
      )}

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
      `}</style>
    </div>
  );
};