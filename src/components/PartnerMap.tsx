"use client";

import { Globe, MapPin } from 'lucide-react';

export const PartnerMap = () => {
  // Mock locations for visual impact
  const locations = [
    { name: 'NASA HQ', x: '20%', y: '40%' },
    { name: 'ESA HQ', x: '48%', y: '35%' },
    { name: 'JAXA', x: '85%', y: '45%' },
    { name: 'ISRO', x: '70%', y: '55%' },
  ];

  return (
    <div className="glass-panel p-8 rounded-2xl relative overflow-hidden h-[300px]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
          <Globe size={14} className="text-primary" /> Global Partner Network
        </h3>
        <span className="text-[9px] text-slate-500 uppercase tracking-widest">Active Nodes: {locations.length}</span>
      </div>
      
      <div className="relative w-full h-48 bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
        {/* Simple SVG Map Background */}
        <svg viewBox="0 0 800 400" className="w-full h-full opacity-20 fill-primary">
          <path d="M150,100 Q200,50 300,100 T500,100 T700,150 T600,300 T300,350 T100,250 Z" />
          <path d="M400,200 Q450,150 550,200 T750,250 T650,350 T450,300 Z" opacity="0.5" />
        </svg>
        
        {locations.map((loc, i) => (
          <div 
            key={i} 
            className="absolute group cursor-pointer" 
            style={{ left: loc.x, top: loc.y }}
          >
            <div className="relative">
              <MapPin size={16} className="text-primary animate-bounce" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 border border-white/10 rounded text-[9px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {loc.name}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-[9px] text-slate-400 uppercase">Active Link</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-slate-700" />
          <span className="text-[9px] text-slate-400 uppercase">Standby</span>
        </div>
      </div>
    </div>
  );
};