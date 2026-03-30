"use client";

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataSharingAgreement } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X, Calendar as CalendarIcon, Building2, Cpu, ShieldCheck, Info, Zap } from 'lucide-react';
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
    hostOrganization: initialData?.hostOrganization || 'HQ-CENTRAL-COMMAND',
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
      <Label htmlFor={id} className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] ml-1 telemetry-font">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            type="button"
            className={cn(
              "w-full justify-start text-left font-normal h-12 rounded-none bg-black/60 border-cyan-500/20 hover:border-cyan-400 hover:bg-cyan-400/5 text-cyan-100 transition-all duration-300 telemetry-font border-l-2",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-cyan-400" />
            {value ? format(parseISO(value), "yyyy.MM.dd") : <span>SELECT_DATE</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-black border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.2)]" align="start">
          <Calendar
            mode="single"
            selected={value ? parseISO(value) : undefined}
            onSelect={(date) => date && onChange(format(date, 'yyyy-MM-dd'))}
            initialFocus
            className="bg-black text-cyan-400"
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="relative group">
      {/* Cyber Decorative Corners */}
      <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-cyan-400 z-10" />
      <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-cyan-400 z-10" />
      
      <div className="glass-panel rounded-none p-8 relative overflow-hidden border-cyan-500/20 bg-black/80 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="scanner-line opacity-40" />
        
        {/* Background Grid Overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

        <div className="flex items-center justify-between mb-12 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-400/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Zap className="text-cyan-400 h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic leading-none telemetry-font">
                {title} <span className="text-cyan-400">_INIT</span>
              </h1>
              <p className="text-[9px] text-cyan-500/60 uppercase tracking-[0.4em] mt-2 telemetry-font">Protocol: Handshake-v2.0.4 // Secure-Link</p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <div className="text-[10px] text-cyan-500/40 telemetry-font">SYSTEM_TIME: {format(new Date(), 'HH:mm:ss')}</div>
            <div className="text-[10px] text-cyan-500/40 telemetry-font">UPLINK_STATUS: ENCRYPTED</div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <Label htmlFor="host" className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] ml-1 telemetry-font">Host_Node</Label>
              <div className="relative group">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-500/40 group-focus-within:text-cyan-400 transition-colors" />
                <Input 
                  id="host" 
                  required 
                  placeholder="ENTER_HOST_ID"
                  value={formData.hostOrganization}
                  onChange={e => setFormData({...formData, hostOrganization: e.target.value})}
                  className="h-12 pl-12 bg-black/40 border-cyan-500/20 rounded-none text-cyan-100 placeholder:text-cyan-900 focus-visible:ring-cyan-400/30 focus-visible:border-cyan-400 transition-all duration-300 telemetry-font border-l-2"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="partner" className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] ml-1 telemetry-font">Partner_Node</Label>
              <div className="relative group">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-500/40 group-focus-within:text-cyan-400 transition-colors" />
                <Input 
                  id="partner" 
                  required 
                  placeholder="ENTER_PARTNER_ID"
                  value={formData.partnerOrganization}
                  onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
                  className="h-12 pl-12 bg-black/40 border-cyan-500/20 rounded-none text-cyan-100 placeholder:text-cyan-900 focus-visible:ring-cyan-400/30 focus-visible:border-cyan-400 transition-all duration-300 telemetry-font border-l-2"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <Label htmlFor="dataType" className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] ml-1 telemetry-font">Data_Stream_Type</Label>
              <div className="relative group">
                <Cpu className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-500/40 group-focus-within:text-cyan-400 transition-colors" />
                <Input 
                  id="dataType" 
                  required 
                  placeholder="STREAM_IDENTIFIER"
                  value={formData.dataType}
                  onChange={e => setFormData({...formData, dataType: e.target.value})}
                  className="h-12 pl-12 bg-black/40 border-cyan-500/20 rounded-none text-cyan-100 placeholder:text-cyan-900 focus-visible:ring-cyan-400/30 focus-visible:border-cyan-400 transition-all duration-300 telemetry-font border-l-2"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status" className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] ml-1 telemetry-font">Initial_State</Label>
              <Select 
                value={formData.status} 
                onValueChange={(val: 'Active' | 'Terminated') => setFormData({...formData, status: val})}
              >
                <SelectTrigger className="h-12 bg-black/40 border-cyan-500/20 rounded-none text-cyan-100 focus:ring-cyan-400/30 focus:border-cyan-400 transition-all duration-300 telemetry-font border-l-2">
                  <SelectValue placeholder="SELECT_STATE" />
                </SelectTrigger>
                <SelectContent className="bg-black border-cyan-500/30 text-cyan-400 telemetry-font">
                  <SelectItem value="Active" className="focus:bg-cyan-500/10 focus:text-cyan-400">ACTIVE_LINK</SelectItem>
                  <SelectItem value="Terminated" className="focus:bg-rose-500/10 focus:text-rose-400">TERMINATED</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-cyan-500/[0.02] border border-cyan-500/10 relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400/40" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-400/40" />
            <DatePicker 
              id="start" 
              label="Link_Start" 
              value={formData.startDate} 
              onChange={val => setFormData({...formData, startDate: val})} 
            />
            <DatePicker 
              id="end" 
              label="Link_Expiry" 
              value={formData.endDate} 
              onChange={val => setFormData({...formData, endDate: val})} 
            />
            <DatePicker 
              id="review" 
              label="Next_Audit" 
              value={formData.reviewDate} 
              onChange={val => setFormData({...formData, reviewDate: val})} 
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 ml-1 mb-1">
              <Info size={12} className="text-cyan-400/60" />
              <Label htmlFor="conditions" className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-[0.3em] telemetry-font">Constraints_&_Directives</Label>
            </div>
            <Textarea 
              id="conditions" 
              placeholder="INPUT_RESTRICTIONS_LOG..."
              className="min-h-[140px] bg-black/40 border-cyan-500/20 rounded-none text-cyan-100 placeholder:text-cyan-900 focus-visible:ring-cyan-400/30 focus-visible:border-cyan-400 transition-all duration-300 resize-none telemetry-font border-l-2"
              value={formData.conditions}
              onChange={e => setFormData({...formData, conditions: e.target.value})}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate(-1)} 
              className="flex-1 h-14 rounded-none border-cyan-500/20 hover:bg-rose-500/10 hover:border-rose-500/50 text-cyan-700 hover:text-rose-400 uppercase text-[10px] font-bold tracking-[0.3em] transition-all telemetry-font"
            >
              <X className="mr-2 h-4 w-4" /> ABORT_PROCEDURE
            </Button>
            <Button 
              type="submit" 
              className="flex-[2] bg-cyan-500 hover:bg-cyan-400 text-black h-14 rounded-none shadow-[0_0_30px_rgba(6,182,212,0.3)] uppercase text-[10px] font-bold tracking-[0.3em] transition-all hover:scale-[1.01] active:scale-[0.99] telemetry-font"
            >
              <Save className="mr-2 h-4 w-4" /> EXECUTE_REGISTRATION
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};