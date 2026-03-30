"use client";

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from '../components/StatusBadge';
import { HardwareManager } from '../components/HardwareManager';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, History, ShieldCheck, Trash2, RefreshCw, Edit3, Terminal, Globe, Lock, Activity, Download, ShieldAlert, CheckCircle2, Recycle, Leaf, Cpu } from 'lucide-react';
import { format, parseISO, addYears } from 'date-fns';
import { showSuccess } from '@/utils/toast';
import { cn } from '@/lib/utils';

const AgreementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement, addHardware, removeHardware, updateHardwareStatus } = useAgreements();
  
  const agreement = agreements.find(a => a.id === id);
  
  if (!agreement) return <div className="p-10 text-center">Agreement not found.</div>;

  const health = calculateHealthStatus(agreement);

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-4 glass-panel p-8 rounded-2xl relative overflow-hidden">
            <div className="scanner-line" />
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <StatusBadge status={health} className="text-xs" />
                  {agreement.isDebrisMitigation && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase tracking-widest flex items-center gap-1">
                      <Leaf size={10} /> Green Space Certified
                    </span>
                  )}
                </div>
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">{agreement.dataType}</h1>
                <div className="flex items-center gap-4 text-slate-400 text-sm">
                  <span className="flex items-center gap-1.5"><Globe size={14} className="text-primary" /> {agreement.partnerOrganization}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white text-xs uppercase">
                  <Download size={14} className="mr-2" /> Export Report
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel p-8 rounded-2xl border-t-2 border-t-emerald-500/50">
                <div className="flex items-center gap-2 mb-6">
                  <Recycle size={18} className="text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Orbital Sustainability</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Asset Mass</span>
                    <span className="text-sm text-white font-black">{agreement.assetMassKg} kg</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Decommissioning Plan</span>
                    <span className={cn(
                      "text-[10px] font-bold uppercase px-2 py-0.5 rounded",
                      agreement.hasDecommissioningPlan ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    )}>
                      {agreement.hasDecommissioningPlan ? 'Verified' : 'Missing'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Sustainability Score</span>
                    <span className="text-sm text-emerald-400 font-black">{agreement.sustainabilityScore}/100</span>
                  </div>
                </div>
              </div>

              <HardwareManager 
                hardware={agreement.linkedHardware || []}
                onAdd={(item) => addHardware(agreement.id, item)}
                onRemove={(hid) => removeHardware(agreement.id, hid)}
                onUpdateStatus={(hid, status) => updateHardwareStatus(agreement.id, hid, status)}
              />
            </div>

            <div className="glass-panel p-8 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <Lock size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Conditions & Restrictions</h3>
              </div>
              <div className="bg-black/40 rounded-xl p-6 border border-white/5 text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">
                {agreement.conditions || "No specific conditions logged."}
              </div>
            </div>

            <div className="glass-panel p-8 rounded-2xl">
              <div className="flex items-center gap-2 mb-8">
                <History size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Activity History</h3>
              </div>
              <div className="space-y-8 relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/5" />
                {agreement.history.map((event) => (
                  <div key={event.id} className="relative pl-10">
                    <div className="absolute left-0 top-1 h-8 w-8 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center z-10">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm uppercase tracking-wider">{event.action}</h4>
                      <span className="text-[10px] text-slate-500">{format(parseISO(event.timestamp), 'yyyy.MM.dd HH:mm:ss')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 italic">{event.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Actions</h3>
              <div className="space-y-3">
                <Button className="w-full justify-start bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
                  <Recycle className="mr-2 h-4 w-4" /> Log Disposal Event
                </Button>
                <Button className="w-full justify-start bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="mr-2 h-4 w-4" /> Verify Compliance
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgreementDetails;