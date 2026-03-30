"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { AgreementCard } from '../components/AgreementCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Plus, Search, Filter, Activity, Calendar, AlertCircle, CheckCircle2, TrendingUp, Bell, ShieldCheck, ArrowUpDown, Loader2, Bomb, ShieldAlert, Clock, Zap, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertSidebar } from '../components/AlertSidebar';
import { PartnerMap } from '../components/PartnerMap';
import { BackgroundEffects } from '../components/BackgroundEffects';
import { KesslerTicker } from '../components/KesslerTicker';
import { NukeAnimation } from '../components/NukeAnimation';
import { SustainabilityPortal } from '../components/SustainabilityPortal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { addMonths, format } from 'date-fns';
import { cn } from '@/lib/utils';
import { showError } from '@/utils/toast';

const TelemetryCard = ({ label, value, icon, alert }: { label: string, value: number | string, icon: React.ReactNode, alert?: boolean }) => (
  <div className={cn(
    "glass-panel p-5 rounded-xl border-l-4 transition-all relative overflow-hidden group",
    alert ? "border-l-rose-500 bg-rose-500/5" : "border-l-primary bg-primary/5"
  )}>
    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="flex justify-between items-start relative z-10">
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-3xl font-black text-white">{typeof value === 'number' ? value.toString().padStart(2, '0') : value}</p>
      </div>
      <div className={cn("p-2 rounded-lg bg-white/5", alert && "animate-pulse")}>
        {icon}
      </div>
    </div>
  </div>
);

const Index = () => {
  const { agreements, alerts, isLoading, isBlackoutActive, toggleBlackout } = useAgreements();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isNuking, setIsNuking] = useState(false);
  const [showPrank, setShowPrank] = useState(false);
  const [temporalOffset, setTemporalOffset] = useState(0);
  const [commandCode, setCommandCode] = useState('');
  const [isBlackoutDialogOpen, setIsBlackoutDialogOpen] = useState(false);
  
  const referenceDate = useMemo(() => addMonths(new Date(), temporalOffset), [temporalOffset]);

  // Automatically notify user of critical alerts on load
  useEffect(() => {
    if (!isLoading && alerts.length > 0) {
      const criticalCount = alerts.filter(a => a.type === 'Critical').length;
      if (criticalCount > 0) {
        showError(`SYSTEM ALERT: ${criticalCount} critical compliance breaches detected.`);
      }
    }
  }, [isLoading, alerts.length]);

  const handleNuke = () => {
    setIsNuking(true);
    setTimeout(() => setShowPrank(true), 2500);
  };

  const handleNukeComplete = () => {
    setIsNuking(false);
    setShowPrank(false);
  };

  const handleBlackoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toggleBlackout(commandCode);
    setCommandCode('');
    setIsBlackoutDialogOpen(false);
  };

  const displayAgreements = showPrank 
    ? agreements.map(a => ({ ...a, status: 'Destroyed' as any }))
    : agreements;

  const filteredAgreements = displayAgreements.filter(a => {
    const matchesSearch = a.partnerOrganization.toLowerCase().includes(search.toLowerCase()) || 
                         a.dataType.toLowerCase().includes(search.toLowerCase());
    const health = showPrank ? 'Expired' : calculateHealthStatus(a as any, referenceDate);
    const matchesStatus = statusFilter === 'All' || health === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'risk') return b.riskScore - a.riskScore;
    if (sortBy === 'expiry') return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  });

  const stats = {
    total: showPrank ? 0 : agreements.length,
    expiring: showPrank ? 0 : agreements.filter(a => calculateHealthStatus(a as any, referenceDate) === 'Expiring Soon').length,
    expired: showPrank ? agreements.length : agreements.filter(a => calculateHealthStatus(a as any, referenceDate) === 'Expired').length,
    overdue: showPrank ? 0 : agreements.filter(a => calculateHealthStatus(a as any, referenceDate) === 'Review Overdue').length,
  };

  return (
    <div className={cn(
      "min-h-screen p-6 md:p-10 pb-20 relative transition-colors duration-1000",
      isBlackoutActive ? "bg-rose-950/20" : ""
    )}>
      <BackgroundEffects />
      <KesslerTicker />
      <SustainabilityPortal />
      <AlertSidebar alerts={alerts} isOpen={isAlertsOpen} onClose={() => setIsAlertsOpen(false)} />
      
      {isNuking && <NukeAnimation onComplete={handleNukeComplete} />}
      
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary">
              <Activity size={18} className={cn(isBlackoutActive ? "text-rose-500" : "animate-pulse")} />
              <span className="text-[10px] font-bold tracking-widest uppercase">
                System Status: {isLoading ? 'Syncing...' : isBlackoutActive ? 'BLACKOUT ACTIVE' : showPrank ? 'CRITICAL FAILURE' : 'Online'}
              </span>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
              HandShake <span className={isBlackoutActive ? "text-rose-500" : "text-primary"}>Manager</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Temporal Sync Slider */}
            <div className="glass-panel p-3 rounded-xl flex flex-col gap-2 w-48 border-primary/20">
              <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
                <span className="text-slate-500 flex items-center gap-1"><Clock size={10} /> Temporal Sync</span>
                <span className="text-primary">+{temporalOffset}M</span>
              </div>
              <Slider 
                value={[temporalOffset]} 
                onValueChange={([v]) => setTemporalOffset(v)} 
                max={60} 
                step={1}
                className="py-1"
              />
              <p className="text-[8px] text-slate-600 uppercase font-mono text-center">
                Ref: {format(referenceDate, 'MMM yyyy')}
              </p>
            </div>

            {/* Notification Bell */}
            <button 
              onClick={() => setIsAlertsOpen(true)}
              className="relative p-3 rounded-xl glass-panel hover:bg-primary/10 hover:border-primary/30 transition-all group"
              title="System Alerts"
            >
              <Bell size={20} className="text-slate-400 group-hover:text-primary" />
              {alerts.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              )}
            </button>

            <Dialog open={isBlackoutDialogOpen} onOpenChange={setIsBlackoutDialogOpen}>
              <DialogTrigger asChild>
                <button 
                  className={cn(
                    "p-3 rounded-xl glass-panel transition-all group",
                    isBlackoutActive ? "bg-rose-500/20 border-rose-500" : "hover:bg-rose-500/10 hover:border-rose-500/30"
                  )}
                  title="Blackout Protocol"
                >
                  <ShieldAlert size={20} className={cn(isBlackoutActive ? "text-rose-500 animate-pulse" : "text-slate-400 group-hover:text-rose-500")} />
                </button>
              </DialogTrigger>
              <DialogContent className="bg-slate-950 border-rose-500/30 text-white">
                <DialogHeader>
                  <DialogTitle className="text-xl font-black uppercase italic tracking-tighter flex items-center gap-2">
                    <ShieldAlert className="text-rose-500" /> Blackout Authorization
                  </DialogTitle>
                </DialogHeader>
                <form handleBlackoutSubmit={handleBlackoutSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Enter Command Code</label>
                    <Input 
                      value={commandCode}
                      onChange={e => setCommandCode(e.target.value.toUpperCase())}
                      placeholder="SIGMA-X"
                      className="bg-black/50 border-rose-500/20 text-center font-mono tracking-[0.5em] uppercase"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase tracking-widest">
                    Execute Protocol
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <button 
              onClick={handleNuke}
              className="p-3 rounded-xl glass-panel hover:bg-rose-500/20 hover:border-rose-500/50 transition-all group"
              title="Emergency Purge"
            >
              <Bomb size={20} className="text-slate-400 group-hover:text-rose-500" />
            </button>
            
            <Link to="/network">
              <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white rounded-xl px-4 h-12 font-bold uppercase tracking-wider text-[10px]">
                <Globe className="mr-2 h-4 w-4" /> Network
              </Button>
            </Link>
            <Link to="/analytics">
              <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white rounded-xl px-4 h-12 font-bold uppercase tracking-wider text-[10px]">
                <TrendingUp className="mr-2 h-4 w-4" /> Analytics
              </Button>
            </Link>
            <Link to="/audit">
              <Button variant="outline" className="border-white/10 hover:bg-white/5 text-white rounded-xl px-4 h-12 font-bold uppercase tracking-wider text-[10px]">
                <ShieldCheck className="mr-2 h-4 w-4" /> Audit
              </Button>
            </Link>
            <Link to="/new">
              <Button className="bg-primary hover:bg-primary/80 text-white rounded-xl px-6 h-12 font-bold uppercase tracking-wider text-[10px] shadow-[0_0_20px_rgba(14,165,233,0.3)]">
                <Plus className="mr-2 h-4 w-4" /> New
              </Button>
            </Link>
          </div>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] animate-pulse">Establishing Secure Database Connection...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TelemetryCard label="Total Agreements" value={stats.total} icon={<Activity className="text-emerald-400" />} />
                <TelemetryCard label="Expiring Soon" value={stats.expiring} icon={<Calendar className="text-amber-400" />} alert={stats.expiring > 0} />
                <TelemetryCard label="Expired" value={showPrank ? "ALL" : stats.expired} icon={<AlertCircle className="text-rose-400" />} alert={stats.expired > 0 || showPrank} />
                <TelemetryCard label="Pending Review" value={stats.overdue} icon={<CheckCircle2 className="text-cyan-400" />} alert={stats.overdue > 0} />
              </div>
              <PartnerMap />
            </div>

            <div className="glass-panel p-2 rounded-xl flex flex-col md:flex-row gap-2 mb-10">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/50 h-4 w-4" />
                <Input 
                  placeholder="Search by partner or data type..." 
                  className="pl-12 h-12 bg-transparent border-none focus-visible:ring-0 text-sm placeholder:text-slate-600"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <div className="w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-12 bg-white/5 border-none rounded-lg text-xs uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Filter className="h-3 w-3 text-primary" />
                        <SelectValue placeholder="Status" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      <SelectItem value="All">All Statuses</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Expiring Soon">Expiring Soon</SelectItem>
                      <SelectItem value="Expired">Expired</SelectItem>
                      <SelectItem value="Review Overdue">Review Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-48">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-12 bg-white/5 border-none rounded-lg text-xs uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <ArrowUpDown className="h-3 w-3 text-primary" />
                        <SelectValue placeholder="Sort By" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="risk">Highest Risk</SelectItem>
                      <SelectItem value="expiry">Soonest Expiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAgreements.map(a => (
                <AgreementCard 
                  key={a.id} 
                  agreement={a as any} 
                  referenceDate={referenceDate}
                  isBlackout={isBlackoutActive}
                />
              ))}
              {filteredAgreements.length === 0 && (
                <div className="col-span-full glass-panel p-20 text-center rounded-2xl border-dashed">
                  <p className="text-slate-500 uppercase tracking-widest">No agreements found</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Index;