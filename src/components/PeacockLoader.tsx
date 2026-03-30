"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface PeacockLoaderProps {
  progress: number;
  message?: string;
}

export const PeacockLoader = ({ progress, message = "ESTABLISHING SECURE UPLINK" }: PeacockLoaderProps) => {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="relative w-48 h-64 mb-8">
        {/* Grayscale Ghost Feather */}
        <svg viewBox="0 0 100 150" className="absolute inset-0 w-full h-full opacity-10 grayscale">
          <path 
            d="M50,140 Q50,100 50,10 M50,10 Q70,30 80,60 T70,110 Q50,130 30,110 T20,60 Q30,30 50,10" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          />
          <circle cx="50" cy="40" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="50" cy="40" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Colorful Filling Feather */}
        <svg 
          viewBox="0 0 100 150" 
          className="absolute inset-0 w-full h-full transition-all duration-300"
          style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }}
        >
          {/* Main Feather Body */}
          <path 
            d="M50,140 Q50,100 50,10 M50,10 Q70,30 80,60 T70,110 Q50,130 30,110 T20,60 Q30,30 50,10" 
            fill="url(#featherGradient)" 
            className="drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]"
          />
          {/* The "Eye" of the feather */}
          <circle cx="50" cy="40" r="15" fill="#0ea5e9" opacity="0.6" />
          <circle cx="50" cy="40" r="10" fill="#fbbf24" opacity="0.8" />
          <circle cx="50" cy="40" r="5" fill="#1e1b4b" />
          
          <defs>
            <linearGradient id="featherGradient" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
        </svg>

        {/* Scanning Line */}
        <div 
          className="absolute left-0 right-0 h-px bg-primary shadow-[0_0_10px_#0ea5e9] z-10 transition-all duration-300"
          style={{ bottom: `${progress}%` }}
        />
      </div>

      <div className="text-center space-y-4 max-w-xs">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-primary/30" />
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] animate-pulse">
            {message}
          </p>
          <span className="h-px w-8 bg-primary/30" />
        </div>
        
        <div className="relative h-1 w-full bg-white/5 rounded-full overflow-hidden">
          <div 
            className="absolute inset-y-0 left-0 bg-primary transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          Progress: {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
};