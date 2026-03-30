"use client";

import React, { useEffect, useState } from 'react';
import { Zap, ShieldAlert, Orbit, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LaserDecommissionProps {
  onComplete: () => void;
  assetName: string;
}

export const LaserDecommission = ({ onComplete, assetName }: LaserDecommissionProps) => {
  const [phase, setPhase] = useState<'targeting' | 'firing' | 'disintegrating' | 'complete'>('targeting');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase === 'targeting') {
      const timer = setTimeout(() => setPhase('firing'), 2000);
      return () => clearTimeout(timer);
    }
    if (phase === 'firing') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setPhase('disintegrating');
            return 100;
          }
          return prev + 2.5;
        });
      }, 50);
      return () => clearInterval(interval);
    }
    if (phase === 'disintegrating') {
      const timer = setTimeout(() => {
        setPhase('complete');
        setTimeout(onComplete, 1000);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(#f43f5e 1px, transparent 1px), linear-gradient(90deg, #f43f5e 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} 
      />

      {/* Targeting Reticle */}
      <div className={cn(
        "relative w-96 h-96 flex items-center justify-center transition-all duration-1000",
        phase === 'disintegrating' ? "scale-150 opacity-0" : "scale-100 opacity-100"
      )}>
        <div className="absolute inset-0 border-2 border-rose-500/20 rounded-full animate-ping" />
        <div className="absolute inset-8 border border-rose-500/40 rounded-full animate-spin-slow" />
        
        {/* Crosshairs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-rose-500/50" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-16 bg-rose-500/50" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-px bg-rose-500/50" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-16 h-px bg-rose-500/50" />

        {/* The Satellite Asset */}
        <div className={cn(
          "relative z-10 transition-all duration-500 flex flex-col items-center",
          phase === 'firing' ? "text-rose-500 scale-110" : "text-white",
          phase === 'disintegrating' && "opacity-0"
        )}>
          <div className="relative">
            <Orbit size={100} className={cn(phase === 'firing' && "animate-pulse")} />
            <Cpu size={32} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary/50" />
          </div>
          <p className="mt-4 text-[8px] font-mono uppercase tracking-[0.5em] opacity-50">Asset ID: {assetName.slice(0, 8)}</p>
        </div>

        {/* Laser Beam */}
        {phase === 'firing' && (
          <div className="absolute top-[-2000px] left-1/2 -translate-x-1/2 w-1.5 bg-rose-500 shadow-[0_0_40px_#f43f5e,0_0_80px_#f43f5e] h-[2000px] animate-in slide-in-from-top duration-300" />
        )}

        {/* Disintegration Particles */}
        {phase === 'disintegrating' && (
          <div className="absolute inset-0 flex items-center justify-center">
            {Array.from({ length: 60 }).map((_, i) => (
              <div 
                key={i}
                className={cn(
                  "absolute rounded-full",
                  i % 3 === 0 ? "w-2 h-2 bg-rose-400" : "w-1 h-1 bg-amber-400"
                )}
                style={{
                  left: '50%',
                  top: '50%',
                  '--rotation': `${Math.random() * 360}deg`,
                  '--distance': `${150 + Math.random() * 300}px`,
                  animation: `disintegrate 2.5s forwards ${Math.random() * 0.3}s`
                } as any}
              />
            ))}
            {/* Central Flash */}
            <div className="absolute w-20 h-20 bg-white rounded-full blur-3xl animate-out fade-out zoom-out duration-1000" />
          </div>
        )}
      </div>

      {/* Status Text */}
      <div className="mt-16 text-center space-y-6 relative z-20">
        <div className="flex items-center justify-center gap-4">
          <ShieldAlert className={cn("text-rose-500", phase === 'firing' && "animate-pulse")} size={24} />
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">
            {phase === 'targeting' && "Locking Target..."}
            {phase === 'firing' && "Laser Uplink: 100% Power"}
            {phase === 'disintegrating' && "Thermal Disintegration"}
            {phase === 'complete' && "Asset Neutralized"}
          </h2>
        </div>
        
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.5em]">
            Protocol: RED-LASER-DECOM // Sector: ORBITAL-7
          </p>
          <p className="text-[9px] font-mono text-rose-500/50 uppercase">
            Warning: High-energy discharge detected
          </p>
        </div>

        {phase === 'firing' && (
          <div className="w-72 h-1.5 bg-white/5 rounded-full overflow-hidden mx-auto border border-white/5">
            <div 
              className="h-full bg-rose-500 shadow-[0_0_10px_#f43f5e] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes disintegrate {
          0% { 
            opacity: 1; 
            transform: rotate(var(--rotation)) translateX(0) scale(1); 
          }
          100% { 
            opacity: 0; 
            transform: rotate(var(--rotation)) translateX(var(--distance)) scale(0); 
          }
        }
        .animate-spin-slow {
          animation: spin 12s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};