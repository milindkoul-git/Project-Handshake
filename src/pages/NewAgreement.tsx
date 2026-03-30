import { useNavigate } from 'react-router-dom';
import { useAgreements } from '../hooks/use-agreements';
import { ArrowLeft } from 'lucide-react';
import { showSuccess } from '@/utils/toast';
import { AgreementForm } from '../components/AgreementForm';
import { DataSharingAgreement } from '../types/agreement';

const NewAgreement = () => {
  const navigate = useNavigate();
  const { addAgreement } = useAgreements();

  const handleSubmit = (data: Omit<DataSharingAgreement, 'id' | 'history'>) => {
    addAgreement(data);
    showSuccess('Agreement registered successfully');
    navigate('/');
  };

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors text-xs uppercase tracking-widest font-bold"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <AgreementForm 
          title="Register New Agreement" 
          submitLabel="Register Agreement" 
          onSubmit={handleSubmit} 
        />
      </div>
    </div>
  );
};

export default NewAgreement;