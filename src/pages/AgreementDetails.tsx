"use client";

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, History, ShieldCheck, Trash2, RefreshCw, Edit3, Terminal, Globe, Lock, Activity, Download, ShieldAlert, CheckCircle2, FileText, ExternalLink } from 'lucide-react';
import { format, parseISO, addYears } from 'date-fns';
import { showSuccess } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

const AgreementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement, toggleComplianceItem } = useAgreements();
  
  const agreement = agreements.find(a => a.id === id);
  
  if (!agreement) return <div className="p-10 text-center">Agreement not found.</div>;

  const health = calculateHealthStatus(agreement);

  const handleRenew = () => {
    const newEndDate = format(addYears(parseISO(agreement.endDate), 1), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { endDate: newEndDate }, 'Renewed');
    showSuccess('Agreement extended by 1 year');
  };

  const handleLogReview = () => {
    const nextReview = format(addYears(new Date(), 0.5), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { reviewDate: nextReview }, 'Review Logged');
    showSuccess('Review logged successfully');
  };

  const handleTerminate = () => {
    updateAgreement(agreement.id, { status: 'Terminated' }, 'Terminated');
    showSuccess('Agreement terminated');
  };

  const handleExport = () => {
    window.print();
    showSuccess('Generating compliance report...');
  };

  return (
    <div className="min-h-screen p-6 md:p-10 print:p-0 print:bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="print:hidden">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest">
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-4 glass-panel p-8 rounded-2xl relative overflow-hidden print:border-black print:text-black print:shadow-none">
            <div className="scanner-line print:hidden" />
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <StatusBadge status={health} className="text-xs" />
                  <span className="text-[10px] text-primary font-bold tracking-widest uppercase">Agreement ID: {agreement.id}</span>
                </div>
                <h1 className="text-4xl font-black text-white print:text-black tracking-tighter uppercase italic">{agreement.dataType}</h1>
                <div className="flex items-center gap-4 text-slate-400 print:text-slate-700 text-sm">
                  <span className="flex items-center gap-1.5"><Globe size={14} className="text-primary" /> {agreement.partnerOrganization}</span>
                  <span className="text-slate-700">|</span>
                  <span className="flex items-center gap-1.5"><Terminal size={14} className="text-primary" /> {agreement.hostOrganization}</span>
                </div>
              </div>
              <div className="flex gap-2 print:hidden">
                <Button onClick={handleExport} variant="outline" className="border-white/10 hover:bg-white/5 text-white text-xs uppercase">
                  <Download size={14} className="mr-2" /> Export Report
                </Button>
                <Link to={`/edit/${agreement.id}`}>
                  <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white text-xs uppercase">
                    <Edit3 size={14} className="mr-2" /> Edit
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DataPoint label="Start Date" value={format(parseISO(agreement.startDate), 'PPP')} icon={<Calendar size={16} />} />
              <DataPoint label="End Date" value={format(parseISO(agreement.endDate), 'PPP')} icon={<Calendar size={16} />} />
              <DataPoint label="Risk Index" value={`${agreement.riskScore}/100`} icon={<ShieldAlert size={16} />} alert={agreement.riskScore > 50} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Compliance Checklist */}
              <div className="glass-panel p-8 rounded-2xl">
                <div className="flex items-center gap-2 mb-6">
                  <CheckCircle2 size={18} className="text-primary" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Compliance Checklist</h3>
                </div>
                <div className="space-y-4">
                  {agreement.complianceChecklist?.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                      <Checkbox 
                        id={item.id} 
                        checked={item.completed} 
                        onCheckedChange={() => toggleComplianceItem(agreement.id, item.id)}
                        className="mt-1 border-primary/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="space-y-1">
                        <label htmlFor={item.id} className={cn(
                          "text-xs font-medium cursor-pointer transition-all",
                          item.completed ? "text-slate-500 line-through" : "text-slate-200"
                        )}>
                          {item.task}
                        </label>
                        <p className="text-[9px] text-slate-600 uppercase">Updated: {format(parseISO(item.updatedAt), 'MMM dd, HH:mm')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Document Vault */}
              <div className="glass-panel p-8 rounded-2xl">
                <div className="flex items-center gap-2 mb-6">
                  <FileText size={18} className="text-primary" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Document Vault</h3>
                </div>
                <div className="space-y-3">
                  {agreement.documents?.length > 0 ? (
                    agreement.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-all group">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded bg-primary/10 text-primary">
                            <FileText size={14} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white group-hover:text-primary transition-colors">{doc.name}</p>
                            <p className="text-[9px] text-slate-500 uppercase">{doc.type} • {doc.size}</p>
                          </div>
                        </div>
                        <button className="text-slate-500 hover:text-white">
                          <ExternalLink size={14} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
                      <p className="text-[10px] text-slate-600 uppercase tracking-widest">No documents uploaded</p>
                      <Button variant="link" className="text-primary text-[10px] uppercase font-bold mt-2">Upload Protocol</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-2xl print:border-black">
              <div className="flex items-center gap-2 mb-6">
                <Lock size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-[0.2em]">Conditions & Restrictions</h3>
              </div>
              <div className="bg-black/40 print:bg-white print:border-black rounded-xl p-6 border border-white/5 text-slate-300 print:text-black leading-relaxed text-sm whitespace-pre-wrap">
                {agreement.conditions || "No specific conditions logged."}
              </div>
            </div>

            <div className="glass-panel p-8 rounded-2xl print:border-black">
              <div className="flex items-center gap-2 mb-8">
                <History size={18} className="text-primary" />
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-[0.2em]">Activity History</h3>
              </div>
              <div className="space-y-8 relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/5 print:bg-slate-200" />
                {agreement.history.map((event) => (
                  <div key={event.id} className="relative pl-10">
                    <div className="absolute left-0 top-1 h-8 w-8 rounded-lg bg-slate-900 print:bg-white border border-white/10 print:border-slate-200 flex items-center justify-center z-10">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <h4 className="font-bold text-white print:text-black text-sm uppercase tracking-wider">{event.action}</h4>
                      <span className="text-[10px] text-slate-500">{format(parseISO(event.timestamp), 'yyyy.MM.dd HH:mm:ss')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 italic">{event.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4 print:hidden">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Actions</h3>
              <div className="space-y-3">
                <CommandButton onClick={handleRenew} icon={<RefreshCw size={14} />} label="Renew Agreement" color="text-emerald-400" />
                <CommandButton onClick={handleLogReview} icon={<ShieldCheck size={14} />} label="Log Review" color="text-cyan-400" />
                <CommandButton onClick={handleTerminate} icon={<Trash2 size={14} />} label="Terminate" color="text-rose-400" />
              </div>
            </div>

            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={16} className="text-primary" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">System Note</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                All changes are logged to the audit history. This record is legally binding under the HandShake Protocol.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DataPoint = ({ label, value, icon, alert }: { label: string, value: string, icon: React.ReactNode, alert?: boolean }) => (
  <div className={cn(
    "glass-panel p-5 rounded-xl border-t-2",
    alert ? "border-t-rose-500 bg-rose-500/5" : "border-t-primary/20"
  )}>
    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">{label}</p>
    <div className="flex items-center gap-2 text-white print:text-black font-bold text-xs">
      <span className="text-primary/50">{icon}</span>
      {value}
    </div>
  </div>
);

const CommandButton = ({ onClick, icon, label, color }: { onClick: () => void, icon: React.ReactNode, label: string, color: string }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-[10px] font-bold uppercase tracking-wider",
      color
    )}
  >
    {icon}
    {label}
  </button>
);

export default AgreementDetails;