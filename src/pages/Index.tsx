"use client";

import { useState } from 'react';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { AgreementCard } from '../components/AgreementCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, Activity, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';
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
              <Activity size={18} />
              <span className="text-[10px] font-bold tracking-widest uppercase">System Status: Online</span>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
              HandShake <span className="text-primary">Manager</span>
            </h1>
          </div>
          <Link to="/new">
            <Button className="bg-primary hover:bg-primary/80 text-white rounded-xl px-8 h-12 font-bold uppercase tracking-wider transition-all hover:translate-y-[-2px]">
              <Plus className="mr-2 h-4 w-4" /> Add New Agreement
            </Button>
          </Link>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <TelemetryCard label="Total Agreements" value={stats.total} icon={<Activity className="text-emerald-400" />} />
          <TelemetryCard label="Expiring Soon" value={stats.expiring} icon={<Calendar className="text-amber-400" />} alert={stats.expiring > 0} />
          <TelemetryCard label="Expired" value={stats.expired} icon={<AlertCircle className="text-rose-400" />} alert={stats.expired > 0} />
          <TelemetryCard label="Pending Review" value={stats.overdue} icon={<CheckCircle2 className="text-cyan-400" />} alert={stats.overdue > 0} />
        </div>

        {/* Control Bar */}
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
          <div className="w-full md:w-6think
The user wants me to continue the previous response exactly where it left off.
The previous response was updating `src/pages/Index.tsx` and got cut off at:
`<div className="w-full md:w-6`

I need to complete the `Index.tsx` file and then proceed to update other files like `AgreementDetails.tsx` and `AgreementCard.tsx` to simplify the wording as requested.

Let's finish `src/pages/Index.tsx` first.
Then I'll update `src/components/AgreementCard.tsx`.
Then I'll update `src/pages/AgreementDetails.tsx`.
Then I'll update `src/components/StatusBadge.tsx` if needed (though the statuses themselves are okay, maybe the styling/font).
Then I'll update `src/pages/NewAgreement.tsx` and `src/pages/EditAgreement.tsx` if they have "computerized" wording.

Wait, the user said "Continue exactly where you left off without any preamble".
The last line was: `<div className="w-full md:w-6`

I will provide the full `src/pages/Index.tsx` first, then the others.

Actually, I should probably just provide the rest of the files in the same response.

Let's look at `src/pages/Index.tsx` again.
The cut off was:
```tsx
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
```

I will rewrite the whole file to be safe and consistent.

Wording changes:
- `INIT_NEW_PROTOCOL` -> `Add New Agreement`
- `SCAN_PARTNER_OR_DATA_TYPE` -> `Search by partner or data type...`
- `FILTER_STATUS` -> `Filter by Status`
- `ALL_STATUS` -> `All Statuses`
- `ACTIVE_ONLY` -> `Active`
- `EXPIRING_SOON` -> `Expiring Soon`
- `EXPIRED_FAIL` -> `Expired`
- `REVIEW_OVERDUE` -> `Review Overdue`
- `No_Data_Streams_Detected` -> `No agreements found`
- `Active_Nodes` -> `Total Agreements`
- `Warning_Alerts` -> `Expiring Soon`
- `Critical_Fail` -> `Expired`
- `Review_Pending` -> `Pending Review`
- `System Online // Uplink Active` -> `System Status: Online`
- `HandShake OS` -> `HandShake Manager`

Let's do it.44">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-12 bg-white/5 border-none rounded-lg text-xs uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Filter className="h-3 w-3 text-primary" />
                  <SelectValue placeholder="Filter by Status" />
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
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgreements.map(a => (
            <AgreementCard key={a.id} agreement={a} />
          ))}
          {filteredAgreements.length === 0 && (
            <div className="col-span-full glass-panel p-20 text-center rounded-2xl border-dashed">
              <p className="text-slate-500 uppercase tracking-widest">No agreements found</p>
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
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-3xl font-black text-white">{value.toString().padStart(2, '0')}</p>
      </div>
      <div className={cn("p-2 rounded-lg bg-white/5", alert && "animate-pulse")}>
        {icon}
      </div>
    </div>
  </div>
);

export default Index;