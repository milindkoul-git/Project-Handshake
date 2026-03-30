"use client";

import React from 'react';
import { useAgreements } from '../hooks/use-agreements';
import { ArrowLeft, History, Search, Filter, ExternalLink, Clock, ShieldCheck } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Input } from '@/components/ui/input';

const AuditLog = () => {
  const navigate = useNavigate();
  const { getAllHistory } = useAgreements();
  const [search, setSearch] = React.useState('');
  
  const history = getAllHistory().filter(h => 
    h.action.toLowerCase().includes(search.toLowerCase()) || 
    h.details.toLowerCase().includes(search.toLowerCase()) ||
    h.agreementName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest font-bold">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
            <ShieldCheck className="text-primary h-6 w-6" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">System <span className="text-primary">Audit Log</span></h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Immutable Governance Record</p>
          </div>
        </div>

        <div className="glass-panel p-2 rounded-xl mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/50 h-4 w-4" />
            <Input 
              placeholder="Search audit records..." 
              className="pl-12 h-12 bg-transparent border-none focus-visible:ring-0 text-sm placeholder:text-slate-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          {history.map((event) => (
            <div key={event.id} className="glass-panel p-6 rounded-xl border-l-2 border-l-primary/30 hover:border-l-primary transition-all group">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                      {event.action}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Clock size={10} /> {format(parseISO(event.timestamp), 'PPP HH:mm:ss')}
                    </span>
                  </div>
                  <p className="text-sm text-white font-medium">{event.details}</p>
                  {event.agreementId && (
                    <Link to={`/agreement/${event.agreementId}`} className="inline-flex items-center gap-1.5 text-[10px] text-primary hover:underline uppercase font-bold tracking-tighter">
                      <ExternalLink size={10} /> Agreement: {event.agreementName}
                    </Link>
                  )}
                </div>
                <div className="text-right hidden md:block">
                  <span className="text-[9px] text-slate-600 uppercase font-mono">ID: {event.id.slice(0, 8)}</span>
                </div>
              </div>
            </div>
          ))}
          
          {history.length === 0 && (
            <div className="text-center py-20 glass-panel rounded-2xl border-dashed">
              <p className="text-slate-500 uppercase tracking-widest">No audit records found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditLog;