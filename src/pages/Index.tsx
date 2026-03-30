"use client";

import { useState } from 'react';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { AgreementCard } from '../components/AgreementCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, AlertTriangle, CheckCircle2, Clock, ShieldAlert, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

  const criticalAgreements = filteredAgreements.filter(a => 
    ['Expiring Soon', 'Expired', 'Review Overdue'].includes(calculateHealthStatus(a))
  );

  const healthyAgreements = filteredAgreements.filter(a => 
    calculateHealthStatus(a) === 'Active'
  );

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Project HandShake</h1>
            <p className="text-slate-500 mt-1">Data Sharing Agreement Health Dashboard</p>
          </div>
          <Link to="/new">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 shadow-lg shadow-indigo-200 transition-all hover:shadow-indigo-300">
              <Plus className="mr-2 h-4 w-4" /> Register Agreement
            </Button>
          </Link>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard label="Total Agreements" value={stats.total} icon={<CheckCircle2 className="text-emerald-500" />} />
          <StatCard label="Expiring Soon" value={stats.expiring} icon={<Clock className="text-amber-500" />} highlight={stats.expiring > 0} />
          <StatCard label="Lapsed/Expired" value={stats.expired} icon={<ShieldAlert className="text-rose-500" />} highlight={stats.expired > 0} />
          <StatCard label="Overdue Reviews" value={stats.overdue} icon={<AlertTriangle className="text-indigo-500" />} highlight={stats.overdue > 0} />
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              placeholder="Search by partner or data type..." 
              className="pl-10 h-11 rounded-xl border-slate-200 bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-white">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <SelectValue placeholder="Filter by status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Expiring Soon">Expiring Soon</SelectItem>
                <SelectItem value="Expired">Expired</SelectItem>
                <SelectItem value="Review Overdue">Review Overdue</SelectItem>
                <SelectItem value="Terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Critical Section */}
        {criticalAgreements.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              <h2 className="text-xl font-bold text-slate-800">Requires Immediate Attention</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {criticalAgreements.map(a => (
                <AgreementCard key={a.id} agreement={a} />
              ))}
            </div>
          </section>
        )}

        {/* Healthy Section */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-6">Active Agreements</h2>
          {healthyAgreements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {healthyAgreements.map(a => (
                <AgreementCard key={a.id} agreement={a} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <p className="text-slate-400">No other active agreements found.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, highlight }: { label: string, value: number, icon: React.ReactNode, highlight?: boolean }) => (
  <div className={`bg-white p-6 rounded-2xl border ${highlight ? 'border-rose-200 shadow-sm' : 'border-slate-100'} flex items-center justify-between`}>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
    </div>
    <div className={`p-3 rounded-xl ${highlight ? 'bg-rose-50' : 'bg-slate-50'}`}>
      {icon}
    </div>
  </div>
);

export default Index;