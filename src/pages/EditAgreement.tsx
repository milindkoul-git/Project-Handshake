"use client";

import { useParams, useNavigate } from 'react-router-dom';
import { useAgreements } from '../hooks/use-agreements';
import { ArrowLeft } from 'lucide-react';
import { showSuccess } from '@/utils/toast';
import { AgreementForm } from '../components/AgreementForm';
import { DataSharingAgreement } from '../types/agreement';

const EditAgreement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, updateAgreement } = useAgreements();
  
  const agreement = agreements.find(a => a.id === id);
  
  if (!agreement) return <div className="p-10 text-center">Agreement not found.</div>;

  const handleSubmit = (data: Omit<DataSharingAgreement, 'id' | 'history'>) => {
    updateAgreement(agreement.id, data);
    showSuccess('Agreement updated successfully');
    navigate(`/agreement/${agreement.id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>

        <AgreementForm 
          title="Edit Agreement" 
          submitLabel="Save Changes" 
          initialData={agreement}
          onSubmit={handleSubmit} 
        />
      </div>
    </div>
  );
};

export default EditAgreement;