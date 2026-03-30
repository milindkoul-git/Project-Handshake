"use client";

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataSharingAgreement, SensitivityLevel, AgreementStatus, OrbitalSector } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X, Calendar as CalendarIcon, Building2, Cpu, ShieldCheck, Info, Leaf, Recycle, Orbit } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

interface AgreementFormProps {
  initialData?: Partial<DataSharingAgreement>;
  onSubmit: (data: any) => void;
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
    status: initialData?.status || 'Active' as AgreementStatus,
    sensitivity: initialData?.sensitivity || 'Medium' as SensitivityLevel,
    orbitalSector: initialData?.orbitalSector || 'LEO-1' as OrbitalSector,
    isDebrisMitigation: initialData?.isDebrisMitigation || false,
    assetMassKg: initialData?.assetMassKg || 0,
    hasDecommissioningPlan: initialData?.hasDecommissioningPlan || false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const DatePicker = ({ id, label, value, onChange }: { id: string, label: string, value: string, onChange: (val: string) => void }) => (
    <div className="space-y-2 flex flex-col">
      <Label htmlFor={id} className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            type="button"
            className={cn(
              "w-full justify-start text-left font-normal h-12 rounded-xl bg-slate-950/50 border-white/5 hover:border-primary/30 hover:bg-primary/5 text-slate-300 transition-all duration-300",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-primary/60" />
            {value ? format(parseISO(value), "PPP") : <span>Pick a date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-slate-950 border-primary/20 shadow-[0_0_20px_rgba(14,165,233,0.1)]" align="start">
          <Calendar
            mode="single"
            selected={value ? parseISO(value) : undefined}
            onSelect={(date) => date && onChange(format(date, 'yyyy-MM-dd'))}
            initialFocus
            className="bg-slate-950 text-white"
          />
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden border-primary/10 shadow-[0_0_40px_rgba(14,165,233,0.05)]">
      <div className="scanner-line opacity-30" />
      
      <div className="flex items-center gap-4 mb-10">
        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 shadow-[0_0_15px_rgba(14,165,233,0.1)]">
          <ShieldCheck className="text-primary h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic leading-none">{title}</h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Secure Data Protocol Registration</p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <Label htmlFor="host" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Host Organization</Label>
            <div className="relative group">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors" />
              <Input 
                id="host" 
                required 
                placeholder="e.g. My Space Agency"
                value={formData.hostOrganization}
                onChange={e => setFormData({...formData, hostOrganization: e.target.value})}
                className="h-12 pl-12 bg-slate-950/50 border-white/5 rounded-xl text-white placeholder:text-slate-700 focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-all duration-300"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Partner Organization</Label>
            <div className="relative group">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors" />
              <Input 
                id="partner" 
                required 
                placeholder="e.g. NASA, ESA"
                value={formData.partnerOrganization}
                onChange={e => setFormData({...formData, partnerOrganization: e.target.value})}
                className="h-12 pl-12 bg-slate-950/50 border-white/5 rounded-xl text-white placeholder:text-slate-700 focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-all duration-300"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            <Label htmlFor="dataType" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Data Type / Protocol</Label>
            <div className="relative group">
              <Cpu className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors" />
              <Input 
                id="dataType" 
                required 
                placeholder="e.g. Satellite Telemetry"
                value={formData.dataType}
                onChange={e => setFormData({...formData, dataType: e.target.value})}
                className="h-12 pl-12 bg-slate-950/50 border-white/5 rounded-xl text-white placeholder:text-slate-700 focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-all duration-300"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="orbitalSector" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Orbital Sector</Label>
            <Select 
              value={formData.orbitalSector} 
              onValueChange={(val: OrbitalSector) => setFormData({...formData, orbitalSector: val})}
            >
              <SelectTrigger className="h-12 bg-slate-950/50 border-white/5 rounded-xl text-slate-300 focus:ring-primary/30 focus:border-primary/30 transition-all duration-300">
                <div className="flex items-center gap-2">
                  <Orbit size={14} className="text-primary/60" />
                  <SelectValue placeholder="Select sector" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-primary/20 text-white">
                <SelectItem value="LEO-1">LEO-1 (Low Earth)</SelectItem>
                <SelectItem value="LEO-2">LEO-2 (Low Earth)</SelectItem>
                <SelectItem value="MEO-1">MEO-1 (Medium Earth)</SelectItem>
                <SelectItem value="GEO-1">GEO-1 (Geostationary)</SelectItem>
                <SelectItem value="HEO-ALPHA">HEO-ALPHA (High Elliptical)</SelectItem>
                <SelectItem value="VLEO-BETA">VLEO-BETA (Very Low Earth)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sensitivity" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Data Sensitivity</Label>
            <Select 
              value={formData.sensitivity} 
              onValueChange={(val: SensitivityLevel) => setFormData({...formData, sensitivity: val})}
            >
              <SelectTrigger className="h-12 bg-slate-950/50 border-white/5 rounded-xl text-slate-300 focus:ring-primary/30 focus:border-primary/30 transition-all duration-300">
                <SelectValue placeholder="Select sensitivity" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-primary/20 text-white">
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] ml-1">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(val: AgreementStatus) => setFormData({...formData, status: val})}
            >
              <SelectTrigger className="h-12 bg-slate-950/50 border-white/5 rounded-xl text-slate-300 focus:ring-primary/30 focus:border-primary/30 transition-all duration-300">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-primary/20 text-white">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sustainability Section */}
        <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="text-emerald-400 h-4 w-4" />
            <h3 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Sustainability & E-waste Protocol</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Checkbox 
                  id="debrisMitigation" 
                  checked={formData.isDebrisMitigation}
                  onCheckedChange={(checked) => setFormData({...formData, isDebrisMitigation: !!checked})}
                  className="border-emerald-500/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                />
                <Label htmlFor="debrisMitigation" className="text-xs text-slate-300 cursor-pointer">Active Debris Mitigation Agreement</Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox 
                  id="decommissioningPlan" 
                  checked={formData.hasDecommissioningPlan}
                  onCheckedChange={(checked) => setFormData({...formData, hasDecommissioningPlan: !!checked})}
                  className="border-emerald-500/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                />
                <Label htmlFor="decommissioningPlan" className="text-xs text-slate-300 cursor-pointer">Verified Decommissioning Plan Included</Label>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="assetMass" className="text-[10px] font-bold text-emerald-400/70 uppercase tracking-[0.2em] ml-1">Asset Mass (kg)</Label>
              <div className="relative group">
                <Recycle className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500/40 group-focus-within:text-emerald-500 transition-colors" />
                <Input 
                  id="assetMass" 
                  type="number"
                  placeholder="0"
                  value={formData.assetMassKg}
                  onChange={e => setFormData({...formData, assetMassKg: parseInt(e.target.value) || 0})}
                  className="h-12 pl-12 bg-slate-950/50 border-emerald-500/10 rounded-xl text-white placeholder:text-slate-700 focus-visible:ring-emerald-500/30 focus-visible:border-emerald-500/30 transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-2xl bg-white/[0.02] border border-white/5">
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
            <Info size={12} className="text-primary/60" />
            <Label htmlFor="conditions" className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em]">Conditions & Restrictions</Label>
          </div>
          <Textarea 
            id="conditions" 
            placeholder="Detail any usage restrictions or compliance requirements..."
            className="min-h-[140px] bg-slate-950/50 border-white/5 rounded-xl text-white placeholder:text-slate-700 focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-all duration-300 resize-none"
            value={formData.conditions}
            onChange={e => setFormData({...formData, conditions: e.target.value})}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-6">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate(-1)} 
            className="flex-1 h-14 rounded-xl border-white/5 hover:bg-white/5 text-slate-500 uppercase text-[10px] font-bold tracking-[0.2em] transition-all"
          >
            <X className="mr-2 h-4 w-4" /> Abort
          </Button>
          <Button 
            type="submit" 
            className="flex-[2] bg-primary hover:bg-primary/80 text-white h-14 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.2)] uppercase text-[10px] font-bold tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Save className="mr-2 h-4 w-4" /> {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
};