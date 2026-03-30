"use client";

import { SystemAlert } from '../types/agreement';
import { ShieldAlert, AlertTriangle, Info, X, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

interface AlertSidebarProps {
  alerts: SystemAlert[];
  isOpen: boolean;
  onClose: () => void;
}

export const AlertSidebar = ({ alerts, isOpen, onClose }: AlertSidebarProps) => {
  return (
    <div className={cn(
      "fixed inset-y-0 right-0 w-80 glass-panel border-l border-white/10 z-50 transition-transform duration-300 transform",
      isOpen ? "translate-x-0" : "translate-x-full"
    )}>
      <div className="p-6 border-b border-white/5 flex justify-between items-center">
        <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
          <ShieldAlert size={14} className="text-primary" /> System Alerts
        </h3>
        <button onClick={onClose} className="text-slate-500 hover:text-white">
          <X size={18} />
        </button>
      </div>
      
      <div className="p-4 space-y-4 overflow-y-auto h-[calc(100vh-70px)]">
        {alerts.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">No active alerts</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className={cn(
              "p-4 rounded-xl border text-[11px] leading-relaxed",
              alert.type === 'Critical' ? "bg-rose-500/5 border-rose-500/20 text-rose-200" :
              alert.type === 'Warning' ? "bg-amber-500/5 border-amber-500/20 text-amber-200" :
              "bg-blue-500/5 border-blue-500/20 text-blue-200"
            )}>
              <div className="flex items-center gap-2 mb-2">
                {alert.type === 'Critical' ? <ShieldAlert size={12} /> : <AlertTriangle size={12} />}
                <span className="font-bold uppercase tracking-tighter">{alert.type}</span>
                <span className="ml-auto text-[9px] opacity-50 flex items-center gap-1">
                  <Clock size={10} /> {format(parseISO(alert.timestamp), 'HH:mm')}
                </span>
              </div>
              {alert.message}
            </div>
          ))
        )}
      </div>
    </div>
  );
};