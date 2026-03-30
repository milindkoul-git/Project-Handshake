import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAgreements } from '../hooks/use-agreements';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save } from 'lucide-react';
import { showSuccess } from '@/utils/toast';

const NewAgreement = () => {
  const navigate = useNavigate();
  const { addAgreement } = useAgreements();
  const [formData, setFormData] = useState({
    partnerOrganization: '',
    hostOrganization: 'My Space Agency',
    dataType: '',
    startDate: '',
    endDate: '',
    reviewDate: '',
    conditions: '',
    status: 'Active' as const,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAgreement(formData);
    showSuccess('Agreement registered successfully');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors">
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">Register New Agreement</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="partner">Partner Organization</Label>
                <Input 
                  id="partner" 
                  required 
                  placeholder="e.g. NASA, ESA"
                  value={formData.partnerOrganization}
                  onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dataType">Data Type</Label>
                <Input 
                  id="dataType" 
                  required 
                  placeholder="e.g. Satellite Imagery"
                  value={formData.dataType}
                  onChange={e => setFormData({...formData, dataType: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="start">Start Date</Label>
                <Input 
                  id="start" 
                  type="date" 
                  required 
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end">End Date</Label>
                <Input 
                  id="end" 
                  type="date" 
                  required 
                  value={formData.endDate}
                  onChange={e => setFormData({...formData, endDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="review">Next Review Date</Label>
                <Input 
                  id="review" 
                  type="date" 
                  required 
                  value={formData.reviewDate}
                  onChange={e => setFormData({...formData, reviewDate: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="conditions">Conditions & Restrictions</Label>
              <Textarea 
                id="conditions" 
                placeholder="Detail any usage restrictions or compliance requirements..."
                className="min-h-[120px]"
                value={formData.conditions}
                onChange={e => setFormData({...formData, conditions: e.target.value})}
              />
            </div>

            <div className="pt-4">
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-xl">
                <Save className="mr-2 h-4 w-4" /> Register Agreement
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewAgreement;