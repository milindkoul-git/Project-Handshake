"use client";

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataSharingAgreement } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X, Calendar as CalendarIcon, Building2, Cpu, ShieldCheck, Info, ArrowRight } from 'lucide-react;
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
      <Label htmlFor={id} className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal h-12 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 text-slate-300",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
            {value ? format(parseISO(value), "PPP") : <span>Pick a date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-slate-900 border-white/10" align="start">
          <Calendar
            mode="single"
            selected={value ? parseISO(value) : undefined}
            onSelect={(date) => date && onChange(format(date, 'yyyy-MM-dd'))}
            initialFocus
            className="bg-slate-900 text-white"
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden">
      <div className="scanner-line" />
      
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <ShieldCheck className="text-primary h-5 w-5" />
        </div>
        <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic">{title}</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="host" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Host Organization</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="host" 
                required 
                placeholder="e.g. My Space Agency"
                value={formData.hostOrganization}
                onChange={e => setFormData({...formData, hostOrganization: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Partner Organization</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="partner" 
                required 
                placeholder="e.g. NASA, ESA"
                value={formData.partnerOrganization}
                onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="dataType" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Data Type / Protocol</Label>
            <div className="relative">
              <Cpu className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="dataType" 
                required 
                placeholder="e.g. Satellite Telemetry"
                value={formData.dataType}
                onChange={e => setFormData({...formData, dataType: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Initial Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(val: 'Active' | 'Terminated') => setFormData({...formData, status: val})}
            >
              <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-slate-300 focus:ring-primary/50">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white">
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
            label="Next Review" 
            value={formData.reviewDate} 
            onChange={val => setFormData({...formData, reviewDate: val})} 
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 ml-1 mb-1">
            <Info size={12} className="text-primary" />
            <Label htmlFor="conditions" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Conditions & Restrictions</Label>
          </div>
          <Textarea 
            id="conditions" 
            placeholder="Detail any usage restrictions or compliance requirements..."
            className="min-h-[120px] bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50 resize-none"
            value={formData.conditions}
            onChange={e => setFormData({...formData, conditions: e.target.value})}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate(-1)} 
            className="flex-1 h-12 rounded-xl border-white/10 hover:bg-white/5 text-slate-400 uppercase text-xs font-bold tracking-widest"
          >
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button><dyad-write path="src/components/AgreementForm.tsx" description="Refining the Agreement Form with a sleek, dark-themed UI and icons.">
"use client";

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataSharingAgreement } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X, Calendar as CalendarIcon, Building2, Cpu, ShieldCheck, Info, ArrowRight } from 'lucide-react';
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
      <Label htmlFor={id} className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal h-12 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 text-slate-300",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
            {value ? format(parseISO(value), "PPP") : <span>Pick a date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-slate-900 border-white/10" align="start">
          <Calendar
            mode="single"
            selected={value ? parseISO(value) : undefined}
            onSelect={(date) => date && onChange(format(date, 'yyyy-MM-dd'))}
            initialFocus
            className="bg-slate-900 text-white"
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden">
      <div className="scanner-line" />
      
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <ShieldCheck className="text-primary h-5 w-5" />
        </div>
        <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic">{title}</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="host" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Host Organization</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="host" 
                required 
                placeholder="e.g. My Space Agency"
                value={formData.hostOrganization}
                onChange={e => setFormData({...formData, hostOrganization: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Partner Organization</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="partner" 
                required 
                placeholder="e.g. NASA, ESA"
                value={formData.partnerOrganization}
                onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="dataType" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Data Type / Protocol</Label>
            <div className="relative">
              <Cpu className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/50" />
              <Input 
                id="dataType" 
                required 
                placeholder="e.g. Satellite Telemetry"
                value={formData.dataType}
                onChange={e => setFormData({...formData, dataType: e.target.value})}
                className="h-12 pl-12 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Initial Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(val: 'Active' | 'Terminated') => setFormData({...formData, status: val})}
            >
              <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-slate-300 focus:ring-primary/50">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white">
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
            label="Next Review" 
            value={formData.reviewDate} 
            onChange={val => setFormData({...formData, reviewDate: val})} 
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 ml-1 mb-1">
            <Info size={12} className="text-primary" />
            <Label htmlFor="conditions" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Conditions & Restrictions</Label>
          </div>
          <Textarea 
            id="conditions" 
            placeholder="Detail any usage restrictions or compliance requirements..."
            className="min-h-[120px] bg-white/5 border-white/10 rounded-xl text-white placeholder:text-slate-600 focus-visible:ring-primary/50 resize-none"
            value={formData.conditions}
            onChange={e => setFormData({...formData, conditions: e.target.value})}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate(-1)} 
            className="flex-1 h-12 rounded-xl border-white/10 hover:bg-white/5 text-slate-400 uppercase text-xs font-bold tracking-widest"
          >
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button 
            type="submit" 
            className="flex-[2] bg-primary hover:bg-primary/80 text-white h-12 rounded-xl shadow-lg shadow-primary/10 uppercase text-xs font-bold tracking-widest"
          >
            <Save className="mr-2 h-4 w-4" /> {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
};