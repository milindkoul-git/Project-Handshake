import { DataSharingAgreement } from '../types/agreement';
import { calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from './StatusBadge';
import { Calendar, Building2, Cpu } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

export const AgreementCard = ({ agreement }: { agreement: DataSharingAgreement }) => {
  const health = calculateHealthStatus(agreement);
  
  return (
    <Link to={`/agreement/${agreement.id}`} className="group block relative overflow-hidden">
      <div className="glass-panel rounded-xl p-5 transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-primary/10">
        <div className="scanner-line opacity-0 group-hover:opacity-100" />
        
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-tighter">
            <Building2 size={12} className="text-primary" />
            <span>Partner: {agreement.partnerOrganization}</span>
          </div>
          <StatusBadge status={health} />
        </div>
        
        <div className="space-y-1 mb-6">
          <div className="flex items-center gap-2 text-xs text-primary/60">
            <Cpu size={14} />
            <span>ID: {agreement.id.slice(0, 8)}</span>
          </div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            {agreement.dataType}
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 uppercase">Expires</span>
            <div className="flex items-center gap-1.5 text-slate-300 text-xs">
              <Calendar size={12} className="text-slate-500" />
              {format(parseISO(agreement.endDate), 'dd MMM yyyy')}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 uppercase">Review</span>
            <div className="flex items-center gap-1.5 text-slate-300 text-xs">
              <Calendar size={12} className="text-slate-500" />
              {format(parseISO(agreement.reviewDate), 'dd MMM yyyy')}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};