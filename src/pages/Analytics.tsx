"use client";

import React from 'react';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line } from 'recharts';
import { ArrowLeft, TrendingUp, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Analytics = () => {
  const navigate = useNavigate();
  const { agreements } = useAgreements();

  const statusData = [
    { name: 'Active', value: agreements.filter(a => calculateHealthStatus(a) === 'Active').length, color: '#10b981' },
    { name: 'Expiring', value: agreements.filter(a => calculateHealthStatus(a) === 'Expiring Soon').length, color: '#f59e0b' },
    { name: 'Expired', value: agreements.filter(a => calculateHealthStatus(a) === 'Expired').length, color: '#f43f5e' },
    { name: 'Overdue', value: agreements.filter(a => calculateHealthStatus(a) === 'Review Overdue').length, color: '#06b6d4' },
  ].filter(d => d.value > 0);

  const riskData = agreements.map(a => ({
    name: a.partnerOrganization.slice(0, 8),
    score: a.riskScore,
    full: 100
  })).sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest font-bold">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
            <TrendingUp className="text-primary h-6 w-6" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Compliance <span className="text-primary">Intelligence</span></h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Advanced Data Governance Analytics</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Health Distribution */}
          <div className="glass-panel p-8 rounded-2xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" /> Agreement Health Distribution
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk Index */}
          <div className="glass-panel p-8 rounded-2xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-2">
              <ShieldAlert size={16} className="text-rose-400" /> Top Risk Profiles
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskData} layout="vertical">
                  <XAxis type="number" hide domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={80} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="score" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-xl border-t-2 border-t-primary">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Avg Risk Score</p>
              <p className="text-3xl font-black text-white">
                {(agreements.reduce((acc, curr) => acc + curr.riskScore, 0) / agreements.length || 0).toFixed(1)}
              </p>
            </div>
            <div className="glass-panel p-6 rounded-xl border-t-2 border-t-emerald-500">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Compliance Rate</p>
              <p className="text-3xl font-black text-white">
                {((agreements.filter(a => calculateHealthStatus(a) === 'Active').length / agreements.length) * 100 || 0).toFixed(0)}%
              </p>
            </div>
            <div className="glass-panel p-6 rounded-xl border-t-2 border-t-amber-500">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Pending Reviews</p>
              <p className="text-3xl font-black text-white">
                {agreements.filter(a => calculateHealthStatus(a) === 'Review Overdue').length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;