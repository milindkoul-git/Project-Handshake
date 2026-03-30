"use client";

import React, { useEffect, useState } from 'react';
import { Zap, ShieldAlert, Loader2 } from 'lucide-react';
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
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
    if (phase === 'disintegrating') {
      const timer = setTimeout(() => {
        setPhase('complete');
        setTimeout(onComplete, 1000);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(#f43f5e 1px, transparent 1px), linear-gradient(90deg, #f43f5e 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} 
      />

      {/* Targeting Reticle */}
      <div className={cn(
        "relative w-80 h-80 flex items-center justify-center transition-all duration-1000",
        phase === 'disintegrating' ? "scale-150 opacity-0" : "scale-100 opacity-100"
      )}>
        <div className="absolute inset-0 border-2 border-rose-500/30 rounded-full animate-ping" />
        <div className="absolute inset-4 border border-rose-500/50 rounded-full animate-spin-slow" />
        
        {/* Crosshairs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-10 bg-rose-500" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-10 bg-rose-500" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-px bg-rose-500" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-px bg-rose-500" />

        {/* The "Satellite" Icon */}
        <div className={cn(
          "relative z-10 transition-all duration-500",
          phase === 'firing' ? "text-rose-500 scale-110" : "text-white",
          phase === 'disintegrating' && "animate-pulse"
        )}>
          <Zap size={80} className={cn(phase === 'firing' && "animate-pulse")} />
        </div>

        {/* Laser Beam */}
        {phase === 'firing' && (
          <div className="absolute top-[-1000px] left-1/2 -translate-x-1/2 w-1 bg-rose-500 shadow-[0_0_30px_#f43f5e,0_0_60px_#f43f5e] h-[1000px] animate-in slide-in-from-top duration-500" />
        )}

        {/* Disintegration Particles */}
        {phase === 'disintegrating' && (
          <div className="absolute inset-0 flex items-center justify-center">
            {Array.from({ length: 40 }).map((_, i) => (
              <div 
                key={i}
                className="absolute w-1 h-1 bg-rose-400 rounded-full"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `rotate(${Math.random() * 360}deg) translateX(${Math.random() * 200}px)`,
                  opacity: 0,
                  animation: `disintegrate 2s forwards ${Math.random() * 0.5}s`
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Status Text */}
      <div className="mt-12 text-center space-y-4 relative z-20">
        <div className="flex items-center justify-center gap-3">
          <ShieldAlert className="text-rose-500 animate-pulse" size={20} />
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">
            {phase === 'targeting' && "Targeting Asset..."}
            {phase === 'firing' && "Laser Uplink Active"}
            {phase === 'disintegrating' && "Thermal Disintegration"}
            {phase === 'complete' && "Asset Neutralized"}
          </h2>
        </div>
        
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em]">
          Asset: {assetName} // Protocol: RED-LASER-DECOM
        </p>

        {phase === 'firing' && (
          <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden mx-auto">
            <div 
              className="h-full bg-rose-500 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes disintegrate {
          0% { opacity: 1; transform: rotate(var(--rotation)) translateX(0); }
          100% { opacity: 0; transform: rotate(var(--rotation)) translateX(300px) scale(0); }
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};