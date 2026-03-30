"use client";

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, History, ShieldCheck, Trash2, RefreshCw, Edit3, Terminal, Globe, Lock, Activity } from 'lucide-react';
import { format, parseISO, addYears } from 'date-fns';
import { showSuccess } from '@/utils/toast';
import { cn } from '@/lib/utils';

const AgreementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement } = useAgreements();
  
  const agreement = agreements.find(a => a.id === id);
  
  if (!agreement) return <div className="p-10 text-center telemetry-font">ERROR: NODE_NOT_FOUND</div>;

  const health = calculateHealthStatus(agreement);

  const handleRenew = () => {
    const newEndDate = format(addYears(parseISO(agreement.endDate), 1), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { endDate: newEndDate }, 'Renewed');
    showSuccess('Protocol Extended: +365 Days');
  };

  const handleLogReview = () => {
    const nextReview = format(addYears(new Date(), 0.5), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { reviewDate: nextReview }, 'Review Logged');
    showSuccess('Review Logged: System Verified');
  };

  const handleTerminate = () => {
    updateAgreement(agreement.id, { status: 'Terminated' }, 'Terminated');
    showSuccess('Protocol Terminated: Connection Severed');
  };

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors telemetry-font text-xs uppercase tracking-widest">
          <ArrowLeft size={14} /> Return_to_Control
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Header Section */}
          <div className="lg:col-span-4 glass-panel p-8 rounded-2xl relative overflow-hidden">
            <div className="scanner-line" />
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <StatusBadge status={health} className="text-xs" />
                  <span className="text-[10px] text-primary telemetry-font font-bold tracking-widest uppercase">Stream_ID: {agreement.id}</span>
                </div>
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">{agreement.dataType}</h1>
                <div className="flex items-center gap-4 text-slate-400 telemetry-font text-sm">
                  <span className="flex items-center gap-1.5"><Globe size={14} className="text-primary" /> {agreement.partnerOrganization}</span>
                  <span className="text-slate-700">|</span>
                  <span className="flex items-center gap-1.5"><Terminal size={14} className="text-primary" /> {agreement.hostOrganization}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/edit/${agreement.id}`}>
                  <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white telemetry-font text-xs uppercase">
                    <Edit3 size={14} className="mr-2" /> Edit_Config
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Telemetry Data */}
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DataPoint label="Start_Epoch" value={format(parseISO(agreement.startDate), 'PPP')} icon={<Calendar size={16} />} />
              <DataPoint label="Expiry_Epoch" value={format(parseISO(agreement.endDate), 'PPP')} icon={<Calendar size={16} />} />
              <DataPoint label="Next_Verification" value={format(parseISO(agreement.reviewDate), 'PPP')} icon={<ShieldCheck size={16} />} />
            </div>

            <div className="glass-panel p-8 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <Lock size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em] telemetry-font">Security_Protocols_&_Conditions</h3>
              </div>
              <div className="bg-black/40 rounded-xl p-6 border border-white/5 text-slate-300 leading-relaxed telemetry-font text-sm whitespace-pre-wrap">
                {agreement.conditions || "> NO_SPECIFIC_RESTRICTIONS_LOGGED"}
              </div>
            </div>

            {/* Mission Log */}
            <div className="glass-panel p-8 rounded-2xl">
              <div className="flex items-center gap-2 mb-8">
                <History size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em] telemetry-font">Mission_Audit_Log</h3>
              </div>
              <div className="space-y-8 relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/5" />
                {agreement.history.map((event) => (
                  <div key={event.id} className="relative pl-10">
                    <div className="absolute left-0 top-1 h-8 w-8 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center z-10">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <h4 className="font-bold text-white telemetry-font text-sm uppercase tracking-wider">{event.action}</h4>
                      <span className="text-[10px] text-slate-500 telemetry-font">{format(parseISO(event.timestamp), 'yyyy.MM.dd HH:mm:ss')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 telemetry-font italic">{event.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Command Sidebar */}
          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest telemetry-font mb-6">Command_Interface</h3>
              <div className="space-y-3">
                <CommandButton onClick={handleRenew} icon={<RefreshCw size={14} />} label="Extend_Protocol" color="text-emerald-400" />
                <CommandButton onClick={handleLogReview} icon={<ShieldCheck size={14} />} label="Verify_System" color="text-cyan-400" />
                <CommandButton onClick={handleTerminate} icon={<Trash2 size={14} />} label="Sever_Uplink" color="text-rose-400" />
              </div>
            </div>

            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={16} className="text-primary" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest telemetry-font">System_Note</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed telemetry-font">
                All telemetry changes are immutable and logged to the central registry. Ensure physical documentation alignment before execution.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DataPoint = ({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) => (
  <div className="glass-panel p-5 rounded-xl border-t-2 border-t-primary/20">
    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest telemetry-font mb-2">{label}</p>
    <div className="flex items-center gap-2 text-white font-bold telemetry-font text-xs">
      <span className="text-primary/50">{icon}</span>
      {value}
    </div>
  </div>
);

const CommandButton = ({ onClick, icon, label, color }: { onClick: () => void, icon: React.ReactNode, label: string, color: string }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all telemetry-font text-[10px] font-bold uppercase tracking-wider",
      color
    )}
  >
    {icon}
    {label}
  </button>
);

export default AgreementDetails;