"use client";

import React, { useMemo, useState } from 'react';
import { useAgreements } from '../hooks/use-agreements';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, Zap, Shield, Activity, Cpu } from 'lucide-react';
import { BackgroundEffects } from '../components/BackgroundEffects';
import { WarpSpeed } from '../components/WarpSpeed';
import { cn } from '@/lib/utils';
import { AnimatePresence } from 'framer-motion';

const Network = () => {
  const navigate = useNavigate();
  const { agreements } = useAgreements();
  const [isWarping, setIsWarping] = useState(true);

  const partners = useMemo(() => {
    const map = new Map();
    agreements.forEach(a => {
      if (!map.has(a.partnerOrganization)) {
        map.set(a.partnerOrganization, {
          name: a.partnerOrganization,
          count: 0,
          agreements: [],
          risk: 0
        });
      }
      const p = map.get(a.partnerOrganization);
      p.count++;
      p.agreements.push(a);
      p.risk = Math.max(p.risk, a.riskScore);
    });
    return Array.from(map.values());
  }, [agreements]);

  return (
    <div className="min-h-screen p-6 md:p-10 relative overflow-hidden">
      <AnimatePresence>
        {isWarping && <WarpSpeed onComplete={() => setIsWarping(false)} />}
      </AnimatePresence>

      <BackgroundEffects />
      
      <div className={cn(
        "max-w-7xl mx-auto relative z-10 transition-all duration-1000",
        isWarping ? "opacity-0 scale-95 blur-xl" : "opacity-100 scale-100 blur-0"
      )}>
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest font-bold"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
            <Globe className="text-primary h-6 w-6 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Orbital <span className="text-primary">Network</span></h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Visualizing Global Partner Constellations</p>
          </div>
        </div>

        <div className="relative w-full aspect-square max-w-3xl mx-auto flex items-center justify-center">
          {/* Central Hub */}
          <div className="absolute z-20 w-32 h-32 rounded-full glass-panel border-2 border-primary flex flex-col items-center justify-center shadow-[0_0_60px_rgba(14,165,233,0.3)] animate-pulse">
            <div className="p-2 rounded-lg bg-primary/10 mb-1">
              <Shield size={20} className="text-primary" />
            </div>
            <span className="text-[10px] font-black text-white uppercase tracking-tighter">Command</span>
            <span className="text-[8px] text-primary font-mono">HQ-ALPHA</span>
          </div>

          {/* Orbit Rings */}
          <div className="absolute w-full h-full border border-white/5 rounded-full pointer-events-none" />
          <div className="absolute w-2/3 h-2/3 border border-white/5 rounded-full pointer-events-none" />
          <div className="absolute w-1/3 h-1/3 border border-white/5 rounded-full pointer-events-none" />

          {/* Partner Constellations */}
          {partners.map((partner, index) => {
            const angle = (index / partners.length) * 2 * Math.PI;
            const radius = 40; // percentage
            const x = 50 + radius * Math.cos(angle);
            const y = 50 + radius * Math.sin(angle);

            return (
              <React.Fragment key={partner.name}>
                {/* Connection Beam */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <line 
                    x1="50%" y1="50%" 
                    x2={`${x}%`} y2={`${y}%`} 
                    stroke={partner.risk > 70 ? "rgba(244,63,94,0.2)" : "rgba(14,165,233,0.2)"} 
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="animate-[dash_20s_linear_infinite]"
                  />
                </svg>

                {/* Partner Node */}
                <div 
                  className="absolute z-30 transform -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <div className="relative flex flex-col items-center">
                    <div className={cn(
                      "w-16 h-16 rounded-full glass-panel border flex items-center justify-center transition-all duration-500 cursor-pointer hover:scale-110 hover:shadow-[0_0_30px_rgba(14,165,233,0.4)]",
                      partner.risk > 70 ? "border-rose-500/50" : "border-primary/30 hover:border-primary"
                    )}>
                      <div className="text-center">
                        <p className="text-[10px] font-black text-white uppercase tracking-tighter">{partner.name}</p>
                        <div className="flex items-center justify-center gap-1 mt-1">
                          <Activity size={8} className="text-primary" />
                          <span className="text-[8px] text-slate-500 font-mono">{partner.count}</span>
                        </div>
                      </div>
                    </div>

                    {/* Hover Details */}
                    <div className="absolute top-full mt-4 w-48 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none translate-y-2 group-hover:translate-y-0 z-40">
                      <div className="glass-panel p-4 rounded-xl border-primary/20 shadow-2xl">
                        <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                          <Zap size={12} className="text-amber-400" /> {partner.name}
                        </h4>
                        <div className="space-y-2">
                          {partner.agreements.map((a: any) => (
                            <div key={a.id} className="flex justify-between items-center text-[9px] uppercase tracking-widest">
                              <span className="text-slate-400 truncate max-w-[100px]">{a.dataType}</span>
                              <span className={cn(
                                "font-bold",
                                a.riskScore > 70 ? "text-rose-500" : "text-emerald-500"
                              )}>{a.riskScore}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-xl border-l-2 border-l-primary">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Active Nodes</p>
            <p className="text-2xl font-black text-white">{partners.length}</p>
          </div>
          <div className="glass-panel p-6 rounded-xl border-l-2 border-l-emerald-500">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Network Integrity</p>
            <p className="text-2xl font-black text-white">99.9%</p>
          </div>
          <div className="glass-panel p-6 rounded-xl border-l-2 border-l-amber-500">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Uplink Latency</p>
            <p className="text-2xl font-black text-white">24ms</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -100; }
        }
        .animate-spin-slow {
          animation: spin 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Network;