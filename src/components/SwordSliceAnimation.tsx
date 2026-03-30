"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SwordSliceAnimationProps {
  onComplete: () => void;
  assetName: string;
}

export const SwordSliceAnimation = ({ onComplete, assetName }: SwordSliceAnimationProps) => {
  const [phase, setPhase] = useState<'warning' | 'slicing' | 'shattering' | 'complete'>('warning');

  useEffect(() => {
    if (phase === 'warning') {
      const timer = setTimeout(() => setPhase('slicing'), 1500);
      return () => clearTimeout(timer);
    }
    if (phase === 'slicing') {
      const timer = setTimeout(() => setPhase('shattering'), 1200);
      return () => clearTimeout(timer);
    }
    if (phase === 'shattering') {
      const timer = setTimeout(onComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  const slices = [
    { id: 1, angle: -45, delay: 0.1, top: '20%' },
    { id: 2, angle: 45, delay: 0.3, top: '50%' },
    { id: 3, angle: -30, delay: 0.5, top: '80%' },
  ];

  return (
    <div className="fixed inset-0 z-[300] bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center overflow-hidden">
      {/* Warning Phase */}
      <AnimatePresence>
        {phase === 'warning' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center space-y-4"
          >
            <div className="p-6 rounded-full bg-rose-500/20 border border-rose-500/50 mx-auto w-fit animate-pulse">
              <ShieldAlert size={64} className="text-rose-500" />
            </div>
            <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">
              Purge <span className="text-rose-500">Authorized</span>
            </h2>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.5em]">
              Target: {assetName} // Protocol: KATANA-PURGE
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slicing Phase */}
      {phase === 'slicing' && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* The Asset being sliced */}
          <motion.div 
            animate={{ x: [0, -5, 5, -5, 0] }}
            transition={{ duration: 0.1, repeat: 10 }}
            className="text-white opacity-40"
          >
            <Zap size={120} />
          </motion.div>

          {/* The Slices */}
          {slices.map((slice) => (
            <motion.div
              key={slice.id}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: [0, 1, 0] }}
              transition={{ delay: slice.delay, duration: 0.3 }}
              className="absolute left-[-50%] right-[-50%] h-1 bg-white shadow-[0_0_20px_#fff,0_0_40px_#0ea5e9] z-50"
              style={{ 
                top: slice.top, 
                transform: `rotate(${slice.angle}deg)`,
                transformOrigin: 'center'
              }}
            />
          ))}
        </div>
      )}

      {/* Shattering Phase */}
      {phase === 'shattering' && (
        <div className="absolute inset-0 flex items-center justify-center">
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ 
                x: (Math.random() - 0.5) * 1000, 
                y: (Math.random() - 0.5) * 1000, 
                opacity: 0,
                rotate: Math.random() * 360
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute w-8 h-8 bg-white/20 border border-white/10 backdrop-blur-sm"
              style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}
            />
          ))}
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 4, opacity: [0, 1, 0] }}
            transition={{ duration: 0.5 }}
            className="absolute w-64 h-64 bg-white rounded-full blur-3xl"
          />
        </div>
      )}

      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} 
      />
    </div>
  );
};