import { HealthStatus } from '../types/agreement';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: HealthStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const variants = {
    'Active': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Expiring Soon': 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse',
    'Expired': 'bg-rose-100 text-rose-700 border-rose-200',
    'Review Overdue': 'bg-indigo-100 text-indigo-700 border-indigo-200',
    'Terminated': 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
      variants[status],
      className
    )}>
      {status}
    </span>
  );
};