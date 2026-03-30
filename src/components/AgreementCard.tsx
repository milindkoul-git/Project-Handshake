import { DataSharingAgreement } from '../types/agreement';
import { calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from './StatusBadge';
import { BlackoutOverlay } from './BlackoutOverlay';
import { Calendar, Building2, Cpu, Leaf, Recycle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface AgreementCardProps {
  agreement: DataSharingAgreement;
  referenceDate?: Date;
  isBlackout?: boolean;
}

export const AgreementCard = ({ agreement, referenceDate, isBlackout }: AgreementCardProps) => {
  const health = calculateHealthStatus(agreement, referenceDate);
  
  return (
    <div className="relative group">
      {isBlackout && <BlackoutOverlay />}
      
      <Link to={`/agreement/${agreement.id}`} className={cn(
        "block relative overflow-hidden transition-all duration-300",
        isBlackout && "pointer-events-none grayscale opacity-50"
      )}>
        <div className="glass-panel rounded-xl p-5 transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-primary/10">
          <div className="scanner-line opacity-0 group-hover:opacity-100" />
          
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-tighter">
                <Building2 size={12} className="text-primary" />
                <span>Partner: {agreement.partnerOrganization}</span>
              </div>
              {agreement.isDebrisMitigation && (
                <div className="flex items-center gap-1 text-emerald-400 text-[9px] font-bold uppercase tracking-widest">
                  <Leaf size={10} /> Green Space Certified
                </div>
              )}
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
              <span className="text-[9px] text-slate-500 uppercase">Orbital Mass</span>
              <div className="flex items-center gap-1.5 text-slate-300 text-xs font-mono">
                <Recycle size={12} className="text-amber-500/70" />
                {agreement.assetMassKg}kg
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase">Sustainability</span>
              <div className={cn(
                "text-xs font-black",
                agreement.sustainabilityScore > 70 ? "text-emerald-400" : "text-amber-400"
              )}>
                {agreement.sustainabilityScore}/100
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};