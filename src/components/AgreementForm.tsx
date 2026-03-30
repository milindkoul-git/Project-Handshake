import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataSharingAgreement } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X, Calendar as CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface AgreementFormProps {
  initialData?: Partial<DataSharingAgreement>;
  onSubmit: (data: Omit<DataSharingAgreement, 'id' | 'history'>) => void;
  title: string;
  submitLabel: string;
}

export const AgreementForm = ({ initialData, onSubmit, title, submitLabel }: AgreementFormProps) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    partnerOrganization: initialData?.partnerOrganization || '',
    hostOrganization: initialData?.hostOrganization || 'My Space Agency',
    dataType: initialData?.dataType || '',
    startDate: initialData?.startDate || format(new Date(), 'yyyy-MM-dd'),
    endDate: initialData?.endDate || format(new Date(), 'yyyy-MM-dd'),
    reviewDate: initialData?.reviewDate || format(new Date(), 'yyyy-MM-dd'),
    conditions: initialData?.conditions || '',
    status: initialData?.status || 'Active' as const,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const DatePicker = ({ id, label, value, onChange }: { id: string, label: string, value: string, onChange: (val: string) => void }) => (
    <div className="space-y-2 flex flex-col">
      <Label htmlFor={id}>{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal h-11 rounded-xl border-slate-200",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value ? format(parseISO(value), "PPP") : <span>Pick a date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value ? parseISO(value) : undefined}
            onSelect={(date) => date && onChange(format(date, 'yyyy-MM-dd'))}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{title}</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="host">Host Organization</Label>
            <Input 
              id="host" 
              required 
              placeholder="e.g. My Space Agency"
              value={formData.hostOrganization}
              onChange={e => setFormData({...formData, hostOrganization: e.target.value})}
              className="h-11 rounded-xl border-slate-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner">Partner Organization</Label>
            <Input 
              id="partner" 
              required 
              placeholder="e.g. NASA, ESA"
              value={formData.partnerOrganization}
              onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
              className="h-11 rounded-xl border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="dataType">Data Type</Label>
            <Input 
              id="dataType" 
              required 
              placeholder="e.g. Satellite Imagery"
              value={formData.dataType}
              onChange={e => setFormData({...formData, dataType: e.target.value})}
              className="h-11 rounded-xl border-slate-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Agreement Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(val: 'Active' | 'Terminated') => setFormData({...formData, status: val})}
            >
              <SelectTrigger className="h-11 rounded-xl border-slate-200">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DatePicker 
            id="start" 
            label="Start Date" 
            value={formData.startDate} 
            onChange={val => setFormData({...formData, startDate: val})} 
          />
          <DatePicker 
            id="end" 
            label="End Date" 
            value={formData.endDate} 
            onChange={val => setFormData({...formData, endDate: val})} 
          />
          <DatePicker 
            id="review" 
            label="Next Review Date" 
            value={formData.reviewDate} 
            onChange={val => setFormData({...formData, reviewDate: val})} 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="conditions">Conditions & Restrictions</Label>
          <Textarea 
            id="conditions" 
            placeholder="Detail any usage restrictions or compliance requirements..."
            className="min-h-[120px] rounded-xl border-slate-200"
            value={formData.conditions}
            onChange={e => setFormData({...formData, conditions: e.target.value})}
          />
        </div>

        <div className="flex gap-4 pt-4">
          <Button type="button" variant="outline" onClick={() => navigate(-1)} className="flex-1 h-12 rounded-xl border-slate-200">
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button type="submit" className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-xl shadow-lg shadow-indigo-100">
            <Save className="mr-2 h-4 w-4" /> {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
};