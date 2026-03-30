"use client";

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, ArrowLeft, ShieldAlert, Globe, Recycle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  delay: number;
}

export const SustainabilityPortal = () => {
  const [isActive, setIsActive] = useState(false);
  const [isDisintegrating, setIsDisintegrating] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const animationFrame = useRef<number>(0);

  const text = "SPACE IS NOT A JUNKYARD. \n\nEvery piece of decommissioned hardware left in orbit contributes to the Kessler Syndrome—a cascade of collisions that could render space inaccessible for centuries. \n\nProper decommissioning isn't just a protocol; it's a responsibility to future generations of explorers. \n\nRECYCLE. DEORBIT. PROTECT THE VOID.";

  // Apply global "withering" effect to the root element only
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    if (isActive) {
      if (isDisintegrating) {
        root.style.transition = "filter 5s ease-in-out, opacity 6s ease-in-out";
        root.style.filter = "grayscale(1) blur(12px) contrast(0.8)";
        root.style.opacity = "0.1";
        root.style.pointerEvents = "none";
      } else if (showContent) {
        root.style.opacity = "0";
        root.style.display = "none";
      }
    } else {
      root.style.display = "block";
      // Small timeout to allow display:block to register before transition
      setTimeout(() => {
        root.style.transition = "filter 2s ease-out, opacity 2s ease-out";
        root.style.filter = "none";
        root.style.opacity = "1";
        root.style.pointerEvents = "auto";
      }, 10);
    }
    
    return () => {
      if (root) {
        root.style.filter = "none";
        root.style.opacity = "1";
        root.style.display = "block";
        root.style.pointerEvents = "auto";
      }
    };
  }, [isActive, isDisintegrating, showContent]);

  const initParticles = (disintegrate: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particleCount = 2000;
    const newParticles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      newParticles.push({
        x: disintegrate ? x : Math.random() * width,
        y: disintegrate ? y : -200,
        originX: x,
        originY: y,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.8) * 2.5, 
        size: Math.random() * 3 + 0.5,
        color: Math.random() > 0.7 ? '#10b981' : '#475569',
        alpha: 0,
        delay: Math.random() * 3000 
      });
    }
    particles.current = newParticles;
  };

  const animate = (startTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const elapsed = performance.now() - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.current.forEach(p => {
      if (isDisintegrating || showContent) {
        if (elapsed > p.delay) {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = Math.max(0, 0.7 - (elapsed - p.delay) / 7000);
        }
      } else {
        const dx = p.originX - p.x;
        const dy = p.originY - p.y;
        p.x += dx * 0.05;
        p.y += dy * 0.05;
        p.alpha = Math.min(0.5, p.alpha + 0.02);
      }

      if (p.alpha > 0) {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    animationFrame.current = requestAnimationFrame(() => animate(startTime));
  };

  const togglePortal = () => {
    if (!isActive) {
      setIsActive(true);
      setIsDisintegrating(true);
      setShowContent(false);
      initParticles(true);
      animate(performance.now());
      
      setTimeout(() => {
        setIsDisintegrating(false);
        setShowContent(true);
      }, 5000);
    } else {
      setShowContent(false);
      setIsDisintegrating(false);
      initParticles(false);
      
      setTimeout(() => {
        setIsActive(false);
        cancelAnimationFrame(animationFrame.current);
      }, 2500);
    }
  };

  const portalContent = (
    <AnimatePresence>
      {isActive && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn(
            "fixed inset-0 z-[9999] overflow-y-auto scrollbar-hide transition-colors duration-[3000ms]",
            showContent ? "bg-slate-950" : "bg-transparent pointer-events-none"
          )}
        >
          <canvas 
            ref={canvasRef} 
            className="fixed inset-0 pointer-events-none z-10"
          />

          {showContent && (
            <div className="min-h-screen w-full flex flex-col items-center justify-start py-20 px-6 relative z-20 pointer-events-auto">
              <motion.div 
                initial={{ y: 60, opacity: 0, filter: 'blur(15px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="max-w-3xl w-full space-y-16"
              >
                <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                  <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                    <Globe className="text-emerald-400 h-16 w-16 animate-pulse" />
                  </div>
                  <div>
                    <h1 className="text-6xl font-black text-white tracking-tighter uppercase italic leading-none">
                      Orbital <span className="text-emerald-400">Legacy</span>
                    </h1>
                    <p className="text-[12px] text-emerald-500/50 uppercase tracking-[0.6em] font-bold mt-4">
                      Sustainability Protocol // Sector: Earth Orbit
                    </p>
                  </div>
                </div>

                <div className="glass-panel p-12 rounded-[2.5rem] border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-40" />
                  
                  <div className="telemetry-font text-2xl md:text-3xl text-emerald-50/90 leading-relaxed font-light">
                    {text.split("").map((char, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 + i * 0.015 }}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { icon: <Recycle size={32} />, label: "Recycle", desc: "Hardware recovery" },
                    { icon: <Zap size={32} />, label: "Deorbit", desc: "Controlled reentry" },
                    { icon: <ShieldAlert size={32} />, label: "Protect", desc: "Future safety" }
                  ].map((item, i) => (
                    <motion.div 
                      key={i}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 4 + i * 0.3 }}
                      className="glass-panel p-8 rounded-3xl border-white/5 flex flex-col items-center text-center gap-4 hover:border-emerald-500/30 transition-colors group"
                    >
                      <div className="text-emerald-400 group-hover:scale-110 transition-transform">{item.icon}</div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-widest">{item.label}</h4>
                      <p className="text-[11px] text-slate-500 uppercase tracking-tighter">{item.desc}</p>
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 5.5 }}
                  onClick={togglePortal}
                  className="flex items-center gap-3 text-emerald-400 hover:text-white transition-all text-sm uppercase tracking-[0.4em] font-black mx-auto group py-10"
                >
                  <ArrowLeft size={18} className="group-hover:-translate-x-2 transition-transform" /> 
                  Restore Command Center
                </motion.button>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button 
        onClick={togglePortal}
        className="fixed bottom-12 right-6 z-[100] p-3 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] group"
        title="Sustainability Protocol"
      >
        <Leaf size={20} className="group-hover:scale-110 transition-transform" />
      </button>
      {createPortal(portalContent, document.body)}
    </>
  );
};