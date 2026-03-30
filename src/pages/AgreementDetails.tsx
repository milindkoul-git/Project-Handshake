"use client";

import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from '../components/StatusBadge';
import { HardwareManager } from '../components/HardwareManager';
import { PeacockLoader } from '../components/PeacockLoader';
import { LaserDecommission } from '../components/LaserDecommission';
import { SwordSliceAnimation } from '../components/SwordSliceAnimation';
import { NeuralNetAnimation } from '../components/NeuralNetAnimation';
import { SustainabilityPortal } from '../components/SustainabilityPortal';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Calendar, History, ShieldCheck, Trash2, RefreshCw, Edit3, Terminal, Globe, Lock, Activity, Download, ShieldAlert, CheckCircle2, Recycle, Leaf, Cpu, Zap, PowerOff, BrainCircuit, Info, BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';
import { format, parseISO, addYears } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';

const AgreementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement, deleteAgreement, addHardware, removeHardware, updateHardwareStatus } = useAgreements();
  
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isDecommissioning, setIsDecommissioning] = useState(false);
  const [isSlicing, setIsSlicing] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsInitialLoading(false), 500);
          return 100;
        }
        return prev + (Math.random() * 15);
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);
  
  const agreement = agreements.find(a => a.id === id);
  
  const directives = useMemo(() => {
    if (!agreement?.conditions) return [];
    return agreement.conditions
      .split(/[.!?]/)
      .filter(s => s.trim().length > 10)
      .map(s => s.trim());
  }, [agreement?.conditions]);

  if (!agreement) return <div className="p-10 text-center text-slate-500 uppercase tracking-widest">Agreement not found.</div>;

  if (isInitialLoading) {
    return <PeacockLoader progress={loadingProgress} message="DECRYPTING ORBITAL PROTOCOL" />;
  }

  if (isDecommissioning) {
    return (
      <LaserDecommission 
        assetName={agreement.dataType} 
        onComplete={() => {
          updateAgreement(agreement.id, { status: 'Decommissioned' }, 'Orbital Laser Decommissioning Complete');
          setIsDecommissioning(false);
          showSuccess('Asset successfully disintegrated via red laser.');
        }} 
      />
    );
  }

  if (isSlicing) {
    return (
      <SwordSliceAnimation 
        assetName={agreement.dataType}
        onComplete={async () => {
          try {
            await deleteAgreement(agreement.id);
            showSuccess('Agreement purged from system registry.');
            navigate('/');
          } catch (e) {
            setIsSlicing(false);
          }
        }}
      />
    );
  }

  const health = calculateHealthStatus(agreement);

  const handleTerminate = () => {
    if (confirm('Are you sure you want to terminate this agreement?')) {
      updateAgreement(agreement.id, { status: 'Terminated' }, 'Agreement Terminated');
      showSuccess('Agreement terminated successfully');
    }
  };

  const handleDelete = () => {
    if (confirm('CRITICAL: Are you sure you want to purge this agreement from the registry? This action is irreversible and will remove all history.')) {
      setIsSlicing(true);
    }
  };

  const handleStandardDecommission = () => {
    if (confirm('Proceed with standard asset decommissioning? This will mark the asset as retired in the registry.')) {
      updateAgreement(agreement.id, { status: 'Decommissioned' }, 'Standard Decommissioning Protocol Executed');
      showSuccess('Asset successfully decommissioned.');
    }
  };

  const handleReview = () => {
    const nextReview = format(addYears(new Date(), 1), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { reviewDate: nextReview }, 'Compliance Review Completed');
    showSuccess('Compliance review logged. Next review set for 1 year from now.');
  };

  const handleRenew = () => {
    const currentEnd = parseISO(agreement.endDate);
    const newEnd = format(addYears(currentEnd, 1), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { endDate: newEnd, status: 'Active' }, 'Agreement Renewed (+1 Year)');
    showSuccess('Agreement renewed for an additional year.');
  };

  const handleLaserDisposal = () => {
    setIsDecommissioning(true);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(agreement, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `agreement-${agreement.id.slice(0, 8)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showSuccess('Agreement protocol exported successfully');
  };

  return (
    <div className="min-h-screen p-6 md:p-10 animate-in fade-in duration-700">
      <SustainabilityPortal />
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest font-bold">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Header Panel */}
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
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">{agreement.dataType}</h1>
                <div className="flex items-center gap-4 text-slate-400 text-sm">
                  <span className="flex items-center gap-1.5"><Globe size={14} className="text-primary" /> {agreement.partnerOrganization}</span>
                  <span className="flex items-center gap-1.5"><Calendar size={14} className="text-primary" /> Ends: {format(parseISO(agreement.endDate), 'PPP')}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/edit/${agreement.id}`}>
                  <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white text-xs uppercase font-bold">
                    <Edit3 size={14} className="mr-2" /> Edit
                  </Button>
                </Link>
                <Button 
                  onClick={handleExport}
                  variant="outline" 
                  className="border-white/10 hover:bg-white/5 text-white text-xs uppercase font-bold"
                >
                  <Download size={14} className="mr-2" /> Export
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content Tabs */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="bg-slate-900/50 border border-white/5 p-1 rounded-xl mb-6">
                <TabsTrigger value="overview" className="text-[10px] uppercase font-bold tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white">Overview</TabsTrigger>
                <TabsTrigger value="analysis" className="text-[10px] uppercase font-bold tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white flex items-center gap-2">
                  <BarChart3 size={12} /> Analysis
                </TabsTrigger>
                <TabsTrigger value="neural" className="text-[10px] uppercase font-bold tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white flex items-center gap-2">
                  <BrainCircuit size={12} /> Neural Directives
                </TabsTrigger>
                <TabsTrigger value="history" className="text-[10px] uppercase font-bold tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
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
              </TabsContent>

              <TabsContent value="analysis" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel p-8 rounded-2xl">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-2">
                        <ShieldAlert size={18} className="text-rose-500" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Risk Profile</h3>
                      </div>
                      <span className={cn(
                        "text-2xl font-black",
                        agreement.riskScore > 70 ? "text-rose-500" : agreement.riskScore > 40 ? "text-amber-500" : "text-emerald-500"
                      )}>{agreement.riskScore}%</span>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500">
                          <span>Sensitivity Impact</span>
                          <span>{agreement.sensitivity}</span>
                        </div>
                        <Progress value={agreement.sensitivity === 'Critical' ? 100 : agreement.sensitivity === 'High' ? 75 : agreement.sensitivity === 'Medium' ? 50 : 25} className="h-1.5 bg-white/5" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500">
                          <span>Compliance Drift</span>
                          <span>{health === 'Active' ? 'Low' : 'High'}</span>
                        </div>
                        <Progress value={health === 'Active' ? 10 : 85} className="h-1.5 bg-white/5" />
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel p-8 rounded-2xl">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-2">
                        <TrendingUp size={18} className="text-emerald-500" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Sustainability Index</h3>
                      </div>
                      <span className="text-2xl font-black text-emerald-500">{agreement.sustainabilityScore}%</span>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500">
                          <span>Debris Mitigation</span>
                          <span>{agreement.isDebrisMitigation ? 'Active' : 'Inactive'}</span>
                        </div>
                        <Progress value={agreement.isDebrisMitigation ? 100 : 0} className="h-1.5 bg-white/5" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500">
                          <span>Hardware Lifecycle</span>
                          <span>{agreement.linkedHardware?.length || 0} Nodes</span>
                        </div>
                        <Progress value={((agreement.linkedHardware?.filter(h => h.disposalStatus === 'Recycled').length || 0) / (agreement.linkedHardware?.length || 1)) * 100} className="h-1.5 bg-white/5" />
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="neural" className="animate-in fade-in slide-in-from-bottom-2">
                <div className="glass-panel p-8 rounded-2xl relative overflow-hidden min-h-[400px]">
                  <NeuralNetAnimation />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                        <BrainCircuit className="text-primary animate-pulse" size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">AI-Synthesized Directives</h3>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest">Neural Engine: v4.2-ORBITAL</p>
                      </div>
                    </div>

                    <div className="grid gap-4">
                      {directives.length > 0 ? directives.map((directive, i) => (
                        <div key={i} className="group p-4 bg-white/5 border-l-2 border-primary/30 hover:border-primary hover:bg-primary/5 transition-all rounded-r-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[9px] text-primary font-black uppercase tracking-widest">Directive {String(i + 1).padStart(2, '0')}</span>
                            <div className="h-px flex-1 bg-primary/10" />
                            <Zap size={10} className="text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{directive}.</p>
                        </div>
                      )) : (
                        <div className="text-center py-20">
                          <Info className="mx-auto text-slate-700 mb-4" size={32} />
                          <p className="text-[10px] text-slate-600 uppercase tracking-widest">Insufficient data for neural synthesis</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="history" className="animate-in fade-in slide-in-from-bottom-2">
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
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar Actions */}
          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Governance Actions</h3>
              <div className="space-y-3">
                <Button 
                  onClick={handleRenew}
                  className="w-full justify-start bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider"
                >
                  <RefreshCw className="mr-2 h-4 w-4" /> Renew Agreement (+1Y)
                </Button>
                <Button 
                  onClick={handleReview}
                  className="w-full justify-start bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 text-[10px] font-bold uppercase tracking-wider"
                >
                  <ShieldCheck className="mr-2 h-4 w-4" /> Log Compliance Review
                </Button>
                <Button 
                  onClick={handleTerminate}
                  disabled={agreement.status === 'Terminated' || agreement.status === 'Decommissioned'}
                  className="w-full justify-start bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 text-[10px] font-bold uppercase tracking-wider"
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Terminate Agreement
                </Button>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border-t-2 border-t-rose-500/30">
              <h3 className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-6">Orbital Disposal</h3>
              <div className="space-y-3">
                <Button 
                  onClick={handleStandardDecommission}
                  disabled={agreement.status === 'Decommissioned'}
                  className="w-full justify-start bg-slate-500/10 hover:bg-slate-500/20 text-slate-400 border-slate-500/20 text-[10px] font-bold uppercase tracking-wider"
                >
                  <PowerOff className="mr-2 h-4 w-4" /> Standard Decommission
                </Button>
                <Button 
                  onClick={handleLaserDisposal}
                  disabled={agreement.status === 'Decommissioned'}
                  className="w-full justify-start bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 text-[10px] font-bold uppercase tracking-wider group"
                >
                  <Zap className="mr-2 h-4 w-4 group-hover:animate-pulse" /> Laser Decommission
                </Button>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border-t-2 border-t-rose-600">
              <h3 className="text-[10px] font-bold text-rose-500 uppercase tracking-widest mb-6">System Registry</h3>
              <Button 
                onClick={handleDelete}
                className="w-full justify-start bg-rose-600/10 hover:bg-rose-600/30 text-rose-500 border-rose-600/20 text-[10px] font-bold uppercase tracking-wider group"
              >
                <AlertTriangle className="mr-2 h-4 w-4 group-hover:animate-bounce" /> Purge from Registry
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgreementDetails;