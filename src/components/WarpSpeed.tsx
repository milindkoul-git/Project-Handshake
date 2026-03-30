"use client";

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const WarpSpeed = ({ onComplete }: { onComplete: () => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars: any[] = [];
    const starCount = 400;
    const speed = 0.05;

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width - canvas.width / 2,
        y: Math.random() * canvas.height - canvas.height / 2,
        z: Math.random() * canvas.width,
        px: 0,
        py: 0
      });
    }

    let animationFrame: number;
    const animate = () => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      stars.forEach(star => {
        star.z -= speed * 500;
        if (star.z <= 0) {
          star.z = canvas.width;
          star.x = Math.random() * canvas.width - canvas.width / 2;
          star.y = Math.random() * canvas.height - canvas.height / 2;
        }

        const x = (star.x / star.z) * canvas.width + cx;
        const y = (star.y / star.z) * canvas.height + cy;

        if (star.px !== 0) {
          ctx.strokeStyle = `rgba(14, 165, 233, ${1 - star.z / canvas.width})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(star.px, star.py);
          ctx.stroke();
        }

        star.px = x;
        star.py = y;
      });

      animationFrame = requestAnimationFrame(animate);
    };

    animate();
    const timer = setTimeout(onComplete, 1500);

    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-slate-950"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter animate-pulse">
            Engaging <span className="text-primary">Warp</span>
          </h2>
          <p className="text-[10px] font-mono text-primary/50 uppercase tracking-[0.5em]">
            Calculating Vector to Orbital Sector 7
          </p>
        </div>
      </div>
    </motion.div>
  );
};