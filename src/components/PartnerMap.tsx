"use client";

import { useState } from 'react';
import { Globe, MapPin, Crosshair, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const PartnerMap = () => {
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  
  const locations = [
    { name: 'NASA HQ', x: '20%', y: '40%', status: 'Active' },
    { name: 'ESA HQ', x: '48%', y: '35%', status: 'Active' },
    { name: 'JAXA', x: '85%', y: '45%', status: 'Standby' },
    { name: 'ISRO', x: '70%', y: '55%', status: 'Active' },
  ];

  return (
    <div className="glass-panel p-8 rounded-2xl relative overflow-hidden h-[300px] group">
      {/* Background Radar Scan */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 border border-primary/20 rounded-full scale-[1.5] animate-[ping_10s_linear_infinite]" />
        <div className="absolute inset-0 border border-primary/10 rounded-full scale-[2] animate-[ping_15s_linear_infinite]" />
      </div>

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Globe size={14} className={cn("text-primary", !selectedNode && "animate-spin-slow")} />
          </div>
          <div>
            <h3 className="text-[10px] font-bold text-white uppercase tracking-widest">Global Partner Network</h3>
            <p className="text-[8px] text-slate-500 uppercase font-mono">
              {selectedNode !== null ? `LOCKED ON: ${locations[selectedNode].name}` : 'SCANNING SECTORS...'}
            </p>
          </div>
        </div>
        {selectedNode !== null && (
          <button 
            onClick={() => setSelectedNode(null)}
            className="text-[8px] font-bold text-primary uppercase tracking-tighter hover:underline"
          >
            Reset View
          </button>
        )}
      </div>
      
      <div className="relative w-full h-40 bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
        {/* Animated Grid Background */}
        <div className="absolute inset-0 opacity-10" 
          style={{ 
            backgroundImage: 'radial-gradient(circle, #0ea5e9 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }} 
        />

        {/* The Map Container with Zoom Logic */}
        <div className={cn(
          "relative w-full h-full transition-all duration-700 ease-in-out",
          selectedNode !== null ? "scale-[2.5]" : "scale-100"
        )}
        style={selectedNode !== null ? {
          transformOrigin: `${locations[selectedNode].x} ${locations[selectedNode].y}`
        } : {}}>
          
          {/* Simple SVG Map Background */}
          <svg viewBox="0 0 800 400" className="w-full h-full opacity-20 fill-primary">
            <path d="M150,100 Q200,50 300,100 T500,100 T700,150 T600,300 T300,350 T100,250 Z" />
            <path d="M400,200 Q450,150 550,200 T750,250 T650,350 T450,300 Z" opacity="0.5" />
          </svg>
          
          {locations.map((loc, i) => (
            <div 
              key={i} 
              className="absolute group/pin cursor-pointer" 
              style={{ left: loc.x, top: loc.y }}
              onClick={() => setSelectedNode(i)}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                {/* Hover Glow Ring */}
                <div className="absolute inset-0 rounded-full bg-primary/40 scale-0 group-hover/pin:scale-[3] transition-transform duration-300 blur-md" />
                
                {/* Selection Crosshair */}
                {selectedNode === i && (
                  <div className="absolute inset-0 -translate-x-1/2 -translate-y-1/2">
                    <Crosshair size={32} className="text-primary animate-spin-slow opacity-50" />
                  </div>
                )}

                <div className={cn(
                  "relative p-1 rounded-full border transition-all duration-300",
                  selectedNode === i ? "bg-primary border-white scale-125" : "bg-slate-900 border-primary/50 group-hover/pin:border-primary"
                )}>
                  <MapPin size={12} className={cn(
                    "transition-colors",
                    selectedNode === i ? "text-white" : "text-primary"
                  )} />
                </div>

                {/* Tooltip */}
                <div className={cn(
                  "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 border border-white/10 rounded text-[9px] text-white whitespace-nowrap transition-all duration-300 pointer-events-none",
                  selectedNode === i ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 group-hover/pin:opacity-100 group-hover/pin:translate-y-0"
                )}>
                  <div className="flex items-center gap-1">
                    <Zap size={8} className="text-amber-400" />
                    {loc.name}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-4 flex justify-between items-center">
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[8px] text-slate-400 uppercase font-bold tracking-tighter">Active Uplink</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <span className="text-[8px] text-slate-400 uppercase font-bold tracking-tighter">Standby</span>
          </div>
        </div>
        <div className="text-[8px] font-mono text-primary/50 uppercase">
          Sector: 0x{selectedNode !== null ? (selectedNode + 1).toString(16) : 'FF'}
        </div>
      </div>
    </div>
  );
};