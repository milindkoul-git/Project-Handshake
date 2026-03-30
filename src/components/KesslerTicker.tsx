"use client";

import { Activity, ShieldAlert, Zap, Globe } from 'lucide-react';

export const KesslerTicker = () => {
  const items = [
    { icon: <Activity size={12} />, text: "UPLINK ESTABLISHED: SATELLITE-X7" },
    { icon: <ShieldAlert size={12} className="text-rose-400" />, text: "DEBRIS ALERT: ORBITAL SECTOR 7G - HIGH DENSITY" },
    { icon: <Zap size={12} className="text-amber-400" />, text: "POWER OPTIMIZED: GROUND STATION BRAVO" },
    { icon: <Globe size={12} className="text-primary" />, text: "NEW PARTNER NODE: JAXA TOKYO HUB" },
    { icon: <Activity size={12} />, text: "TELEMETRY SYNC COMPLETE: 99.8% ACCURACY" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-8 bg-slate-950/80 backdrop-blur-md border-t border-white/5 z-40 overflow-hidden flex items-center">
      <div className="flex items-center gap-8 whitespace-nowrap animate-ticker px-4">
        {[...items, ...items].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
            <span className="text-primary">{item.icon}</span>
            {item.text}
            <span className="mx-4 text-slate-800">|</span>
          </div>
        ))}
      </div>
    </div>
  );
};