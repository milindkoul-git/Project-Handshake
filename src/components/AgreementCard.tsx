import { DataSharingAgreement } from '../types/agreement';
import { calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from './StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/button';
import { Calendar, Building2, Database } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

export const AgreementCard = ({ agreement }: { agreement: DataSharingAgreement }) => {
  const health = calculateHealthStatus(agreement);
  
  return (
    <Link to={`/agreement/${agreement.id}`} className="block transition-transform hover:scale-[1.01]">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <Building2 size={16} />
            <span>{agreement.partnerOrganization}</span>
          </div>
          <StatusBadge status={health} />
        </div>
        
        <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
          <Database size={18} className="text-indigo-500" />
          {agreement.dataType}
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-50">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Expires</span>
            <div className="flex items-center gap-1.5 text-slate-700 text-sm font-medium">
              <Calendar size={14} className="text-slate-400" />
              {format(parseISO(agreement.endDate), 'MMM dd, yyyy')}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Next Review</span>
            <div className="flex items-center gap-1.5 text-slate-700 text-sm font-medium">
              <Calendar size={14} className="text-slate-400" />
              {format(parseISO(agreement.reviewDate), 'MMM dd, yyyy')}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};