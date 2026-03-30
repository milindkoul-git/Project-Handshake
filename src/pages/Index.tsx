"use client";

import { useState } from 'react';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { AgreementCard } from '../components/AgreementCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, Radio, Activity, Zap, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const Index = () => {
  const { agreements } = useAgreements();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const filteredAgreements = agreements.filter(a => {
    const matchesSearch = a.partnerOrganization.toLowerCase().includes(search.toLowerCase()) || 
                         a.dataType.toLowerCase().includes(search.toLowerCase());
    const health = calculateHealthStatus(a);
    const matchesStatus = statusFilter === 'All' || health === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: agreements.length,
    expiring: agreements.filter(a => calculateHealthStatus(a) === 'Expiring Soon').length,
    expired: agreements.filter(a => calculateHealthStatus(a) === 'Expired').length,
    overdue: agreements.filter(a => calculateHealthStatus(a) === 'Review Overdue').length,
  };

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary">
              <Radio size={20} className="animate-pulse" />
              <span className="text-[10px] font-bold tracking-[0.3em] uppercase telemetry-font">System Online // Uplink Active</span>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
              HandShake <span className="text-primary">OS</span>
            </h1>
          </div>
          <Link to="/new">
            <Button className="bg-primary hover:bg-primary/80 text-white rounded-none border-b-4 border-primary-foreground/20 px-8 h-12 telemetry-font font-bold uppercase tracking-widest transition-all hover:translate-y-[-2px]">
              <Plus className="mr-2 h-4 w-4" /> Init_New_Protocol
            </Button>
          </Link>
        </header>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <TelemetryCard label="Active_Nodes" value={stats.total} icon={<Activity className="text-emerald-400" />} />
          <TelemetryCard label="Warning_Alerts" value={stats.expiring} icon={<Zap className="text-amber-400" />} alert={stats.expiring > 0} />
          <TelemetryCard label="Critical_Fail" value={stats.expired} icon={<Shield className="text-rose-400" />} alert={stats.expired > 0} />
          <TelemetryCard label="Review_Pending" value={stats.overdue} icon={<Search className="text-cyan-400" />} alert={stats.overdue > 0} />
        </div>

        {/* Control Bar */}
        <div className="glass-panel p-2 rounded-xl flex flex-col md:flex-row gap-2 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/50 h-4 w-4" />
            <Input 
              placeholder="SCAN_PARTNER_OR_DATA_TYPE..." 
              className="pl-12 h-12 bg-transparent border-none focus-visible:ring-0 telemetry-font text-sm placeholder:text-slate-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-12 bg-white/5 border-none rounded-lg telemetry-font text-xs uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Filter className="h-3 w-3 text-primary" />
                  <SelectValue placeholder="FILTER_STATUS" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white telemetry-font">
                <SelectItem value="All">ALL_STATUS</SelectItem>
                <SelectItem value="Active">ACTIVE_ONLY</SelectItem>
                <SelectItem value="Expiring Soon">EXPIRING_SOON</SelectItem>
                <SelectItem value="Expired">EXPIRED_FAIL</SelectItem>
                <SelectItem value="Review Overdue">REVIEW_OVERDUE</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgreements.map(a => (
            <AgreementCard key={a.id} agreement={a} />
          ))}
          {filteredAgreements.length === 0 && (
            <div className="col-span-full glass-panel p-20 text-center rounded-2xl border-dashed">
              <p className="text-slate-500 telemetry-font uppercase tracking-widest">No_Data_Streams_Detected</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TelemetryCard = ({ label, value, icon, alert }: { label: string, value: number, icon: React.ReactNode, alert?: boolean }) => (
  <div className={cn(
    "glass-panel p-5 rounded-xl border-l-4 transition-all",
    alert ? "border-l-rose-500 bg-rose-500/5" : "border-l-primary bg-primary/5"
  )}>
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest telemetry-font">{label}</p>
        <p className="text-3xl font-black text-white telemetry-font">{value.toString().padStart(2, '0')}</p>
      </div>
      <div className={cn("p-2 rounded-lg bg-white/5", alert && "animate-pulse")}>
        {icon}
      </div>
    </div>
  </div>
);

export default Index;