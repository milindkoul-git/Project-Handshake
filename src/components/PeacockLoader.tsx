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
      <div className="relative w-56 h-72 mb-8">
        {/* Grayscale Ghost Feather (Background) */}
        <svg viewBox="0 0 100 150" className="absolute inset-0 w-full h-full opacity-10 grayscale">
          <defs>
            <path id="featherPath" d="M50,145 C50,145 50,130 50,110 C50,80 90,70 90,45 C90,20 72,5 50,5 C28,5 10,20 10,45 C10,70 50,80 50,110" />
          </defs>
          <use href="#featherPath" fill="none" stroke="currentColor" strokeWidth="1" />
          {/* Rachis (Stem) */}
          <line x1="50" y1="145" x2="50" y2="10" stroke="currentColor" strokeWidth="0.5" />
          {/* Eye Outline */}
          <ellipse cx="50" cy="45" rx="18" ry="22" fill="none" stroke="currentColor" strokeWidth="0.5" />
        </svg>

        {/* Colorful Filling Feather */}
        <svg 
          viewBox="0 0 100 150" 
          className="absolute inset-0 w-full h-full transition-all duration-300"
          style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }}
        >
          <defs>
            <linearGradient id="featherGradient" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="40%" stopColor="#10b981" />
              <stop offset="80%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
            
            <radialGradient id="eyeOuter" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>

            <radialGradient id="eyeInner" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </radialGradient>
          </defs>

          {/* Main Vane */}
          <path 
            d="M50,145 C50,145 50,130 50,110 C50,80 90,70 90,45 C90,20 72,5 50,5 C28,5 10,20 10,45 C10,70 50,80 50,110" 
            fill="url(#featherGradient)" 
            className="drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]"
          />

          {/* Central Rachis */}
          <line x1="50" y1="145" x2="50" y2="10" stroke="#064e3b" strokeWidth="1" opacity="0.5" />

          {/* The "Eye" - Lowered and Ovoid */}
          <g transform="translate(0, 5)">
            {/* Outer Eye Ring */}
            <ellipse cx="50" cy="45" rx="20" ry="24" fill="#065f46" opacity="0.4" />
            <ellipse cx="50" cy="45" rx="16" ry="20" fill="url(#eyeOuter)" />
            
            {/* Middle Eye Ring */}
            <ellipse cx="50" cy="45" rx="10" ry="13" fill="#1e1b4b" />
            
            {/* Inner Pupil */}
            <ellipse cx="50" cy="42" rx="6" ry="8" fill="url(#eyeInner)" />
            
            {/* Highlight */}
            <circle cx="47" cy="38" r="2" fill="white" opacity="0.3" />
          </g>
        </svg>

        {/* Scanning Line */}
        <div 
          className="absolute left-0 right-0 h-px bg-primary shadow-[0_0_15px_#0ea5e9] z-10 transition-all duration-300"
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