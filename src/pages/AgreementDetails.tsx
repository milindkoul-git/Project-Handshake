"use client";

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAgreements, calculateHealthStatus } from '../hooks/use-agreements';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, History, ShieldCheck, Trash2, RefreshCw, Edit3 } from 'lucide-react';
import { format, parseISO, addYears } from 'date-fns';
import { showSuccess } from '@/utils/toast';

const AgreementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement } = useAgreements();
  
  const agreement = agreements.find(a => a.id === id);
  
  if (!agreement) return <div className="p-10 text-center">Agreement not found.</div>;

  const health = calculateHealthStatus(agreement);

  const handleRenew = () => {
    const newEndDate = format(addYears(parseISO(agreement.endDate), 1), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { endDate: newEndDate }, 'Renewed');
    showSuccess('Agreement renewed for 1 year');
  };

  const handleLogReview = () => {
    const nextReview = format(addYears(new Date(), 0.5), 'yyyy-MM-dd');
    updateAgreement(agreement.id, { reviewDate: nextReview }, 'Review Logged');
    showSuccess('Review logged. Next review scheduled.');
  };

  const handleTerminate = () => {
    updateAgreement(agreement.id, { status: 'Terminated' }, 'Terminated');
    showSuccess('Agreement terminated');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors">
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">{agreement.dataType}</h1>
                  <p className="text-slate-500 text-lg mt-1">Partner: {agreement.partnerOrganization}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={health} className="text-sm px-4 py-1" />
                  <Link to={`/edit/${agreement.id}`}>
                    <Button variant="ghost" size="sm" className="text-slate-400 hover:text-indigo-600">
                      <Edit3 size={14} className="mr-1" /> Edit Details
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 py-6 border-y border-slate-100">
                <InfoItem label="Start Date" value={format(parseISO(agreement.startDate), 'PPP')} icon={<Calendar size={16} />} />
                <InfoItem label="End Date" value={format(parseISO(agreement.endDate), 'PPP')} icon={<Calendar size={16} />} />
                <InfoItem label="Next Review" value={format(parseISO(agreement.reviewDate), 'PPP')} icon={<ShieldCheck size={16} />} />
              </div>

              <div className="mt-8">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Conditions & Usage Restrictions</h3>
                <div className="bg-slate-50 rounded-xl p-5 text-slate-700 leading-relaxed">
                  {agreement.conditions || "No specific conditions recorded."}
                </div>
              </div>
            </div>

            {/* History Log */}
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <History size={20} className="text-slate-400" />
                <h2 className="text-xl font-bold text-slate-800">Audit History</h2>
              </div>
              <div className="space-y-6">
                {agreement.history.map((event, idx) => (
                  <div key={event.id} className="relative pl-8 pb-6 last:pb-0">
                    {idx !== agreement.history.length - 1 && (
                      <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-slate-100" />
                    )}
                    <div className="absolute left-0 top-1.5 h-6 w-6 rounded-full bg-indigo-50 border-2 border-indigo-200 flex items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-indigo-500" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-800">{event.action}</h4>
                        <span className="text-xs text-slate-400">{format(parseISO(event.timestamp), 'MMM dd, HH:mm')}</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{event.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4">Management Actions</h3>
              <div className="space-y-3">
                <Button onClick={handleRenew} variant="outline" className="w-full justify-start h-11 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200">
                  <RefreshCw className="mr-2 h-4 w-4" /> Renew Agreement
                </Button>
                <Button onClick={handleLogReview} variant="outline" className="w-full justify-start h-11 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200">
                  <ShieldCheck className="mr-2 h-4 w-4" /> Log Review Event
                </Button>
                <Button onClick={handleTerminate} variant="outline" className="w-full justify-start h-11 border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200">
                  <Trash2 className="mr-2 h-4 w-4" /> Terminate Agreement
                </Button>
              </div>
            </div>

            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-100">
              <h3 className="font-bold mb-2">Compliance Note</h3>
              <p className="text-indigo-100 text-sm leading-relaxed">
                All changes to this agreement are logged with a timestamp for regulatory compliance. Ensure all physical documents match these digital records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">{label}</p>
    <div className="flex items-center gap-2 text-slate-700 font-medium">
      <span className="text-slate-300">{icon}</span>
      {value}
    </div>
  </div>
);

export default AgreementDetails;