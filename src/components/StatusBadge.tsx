import { HealthStatus } from '../types/agreement';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: HealthStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const variants = {
    'Active': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]',
    'Expiring Soon': 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.1)]',
    'Expired': 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.1)]',
    'Review Overdue': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]',
    'Terminated': 'bg-slate-500/10 text-slate-400 border-slate-500/30',
    'Decommissioned': 'bg-slate-800/50 text-slate-500 border-slate-700',
    'Conflict': 'bg-rose-600/20 text-rose-500 border-rose-500/50 animate-bounce shadow-[0_0_15px_rgba(244,63,94,0.3)]',
  };

  return (
    <span className={cn(
      "px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border telemetry-font",
      variants[status],
      className
    )}>
      {status}
    </span>
  );
};