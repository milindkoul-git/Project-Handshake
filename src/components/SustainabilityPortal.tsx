"use client";

import React, { useState, useEffect, useRef } from 'react';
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

  const initParticles = (disintegrate: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particleCount = 1500;
    const newParticles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      newParticles.push({
        x: disintegrate ? x : Math.random() * width,
        y: disintegrate ? y : -200,
        originX: x,
        originY: y,
        vx: (Math.random() - 0.5) * 2, // Slower drift
        vy: (Math.random() - 0.8) * 3, // Drifting upwards like ash
        size: Math.random() * 2 + 0.5,
        color: Math.random() > 0.7 ? '#10b981' : '#64748b', // Mix of green and "dust" gray
        alpha: 0,
        delay: Math.random() * 2000 // Staggered start for withering effect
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
      if (isDisintegrating) {
        if (elapsed > p.delay) {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = Math.max(0, 0.8 - (elapsed - p.delay) / 3000);
        }
      } else {
        // Reforming
        const dx = p.originX - p.x;
        const dy = p.originY - p.y;
        p.x += dx * 0.05;
        p.y += dy * 0.05;
        p.alpha = Math.min(0.6, p.alpha + 0.01);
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
      
      // Slow transition to content
      setTimeout(() => {
        setIsDisintegrating(false);
        setShowContent(true);
      }, 4500);
    } else {
      setShowContent(false);
      setIsDisintegrating(false);
      initParticles(false);
      
      setTimeout(() => {
        setIsActive(false);
        cancelAnimationFrame(animationFrame.current);
      }, 2000);
    }
  };

  return (
    <>
      <button 
        onClick={togglePortal}
        className="fixed bottom-12 right-6 z-[60] p-3 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] group"
        title="Sustainability Protocol"
      >
        <Leaf size={20} className="group-hover:scale-110 transition-transform" />
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center overflow-hidden"
          >
            {/* Withering Overlay - Organic Decay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: isDisintegrating ? 1 : 0 }}
              className="absolute inset-0 pointer-events-none z-20 bg-slate-950"
              style={{
                maskImage: 'radial-gradient(circle at center, transparent 0%, black 100%)',
                WebkitMaskImage: 'radial-gradient(circle at center, transparent 0%, black 100%)',
              }}
            />

            <canvas 
              ref={canvasRef} 
              className="absolute inset-0 pointer-events-none z-30"
            />

            {showContent && (
              <div className="max-w-3xl w-full p-8 relative z-40">
                <motion.div 
                  initial={{ y: 40, opacity: 0, filter: 'blur(10px)' }}
                  animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="space-y-12"
                >
                  <div className="flex items-center gap-6">
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                      <Globe className="text-emerald-400 h-12 w-12 animate-pulse" />
                    </div>
                    <div>
                      <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic">
                        Orbital <span className="text-emerald-400">Legacy</span>
                      </h1>
                      <p className="text-[10px] text-emerald-500/50 uppercase tracking-[0.5em] font-bold">
                        Sustainability Protocol // Sector: Earth Orbit
                      </p>
                    </div>
                  </div>

                  <div className="glass-panel p-10 rounded-3xl border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-30" />
                    
                    <div className="telemetry-font text-xl md:text-2xl text-emerald-100/90 leading-relaxed">
                      {text.split("").map((char, i) => (
                        <motion.span
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 + i * 0.02 }}
                        >
                          {char}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { icon: <Recycle />, label: "Recycle", desc: "Hardware recovery" },
                      { icon: <Zap />, label: "Deorbit", desc: "Controlled reentry" },
                      { icon: <ShieldAlert />, label: "Protect", desc: "Future safety" }
                    ].map((item, i) => (
                      <motion.div 
                        key={i}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 3.5 + i * 0.2 }}
                        className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col items-center text-center gap-3"
                      >
                        <div className="text-emerald-400">{item.icon}</div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-widest">{item.label}</h4>
                        <p className="text-[10px] text-slate-500 uppercase">{item.desc}</p>
                      </motion.div>
                    ))}
                  </div>

                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 4.5 }}
                    onClick={togglePortal}
                    className="flex items-center gap-2 text-emerald-400 hover:text-white transition-colors text-xs uppercase tracking-[0.3em] font-black mx-auto group"
                  >
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
                    Restore Command Center
                  </motion.button>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};