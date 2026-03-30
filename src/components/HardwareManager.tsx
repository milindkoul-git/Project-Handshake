"use client";

import { useState } from 'react';
import { LinkedHardware } from '../types/agreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Cpu, Plus, Trash2, Recycle, Clock, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HardwareManagerProps {
  hardware: LinkedHardware[];
  onAdd: (item: Omit<LinkedHardware, 'id'>) => void;
  onRemove: (id: string) => void;
  onUpdateStatus: (id: string, status: LinkedHardware['disposalStatus']) => void;
}

export const HardwareManager = ({ hardware, onAdd, onRemove, onUpdateStatus }: HardwareManagerProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    type: 'Sensor',
    serialNumber: '',
    eolDate: new Date().toISOString().split('T')[0],
    disposalStatus: 'In Use' as const
  });

  const handleAdd = () => {
    if (!newItem.name) return;
    onAdd(newItem);
    setNewItem({ name: '', type: 'Sensor', serialNumber: '', eolDate: new Date().toISOString().split('T')[0], disposalStatus: 'In Use' });
    setIsAdding(false);
  };

  return (
    <div className="glass-panel p-8 rounded-2xl border-t-2 border-t-primary/50">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <Cpu size={18} className="text-primary" />
          <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Hardware Lifecycle</h3>
        </div>
        <Button 
          onClick={() => setIsAdding(!isAdding)} 
          variant="outline" 
          size="sm" 
          className="h-8 border-primary/20 text-primary hover:bg-primary/10 text-[10px] uppercase font-bold"
        >
          {isAdding ? 'Cancel' : <><Plus size={14} className="mr-1" /> Link Hardware</>}
        </Button>
      </div>

      {isAdding && (
        <div className="mb-8 p-4 rounded-xl bg-white/5 border border-white/10 space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-[9px] uppercase text-slate-500">Device Name</Label>
              <Input 
                value={newItem.name} 
                onChange={e => setNewItem({...newItem, name: e.target.value})}
                className="h-9 bg-slate-950 border-white/10 text-xs"
                placeholder="e.g. X-Band Receiver"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[9px] uppercase text-slate-500">Serial Number</Label>
              <Input 
                value={newItem.serialNumber} 
                onChange={e => setNewItem({...newItem, serialNumber: e.target.value})}
                className="h-9 bg-slate-950 border-white/10 text-xs"
                placeholder="SN-99021"
              />
            </div>
          </div>
          <Button onClick={handleAdd} className="w-full h-9 bg-primary text-white text-[10px] uppercase font-bold">
            Register Hardware Node
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {hardware.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">No ground hardware linked</p>
          </div>
        ) : (
          hardware.map(item => (
            <div key={item.id} className="group flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-2 rounded-lg",
                  item.disposalStatus === 'Recycled' ? "bg-emerald-500/10 text-emerald-400" :
                  item.disposalStatus === 'E-waste' ? "bg-rose-500/10 text-rose-400" : "bg-primary/10 text-primary"
                )}>
                  <Cpu size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{item.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[9px] text-slate-500 uppercase flex items-center gap-1">
                      <Clock size={10} /> EOL: {item.eolDate}
                    </span>
                    <span className="text-[9px] text-slate-500 uppercase font-mono">SN: {item.serialNumber}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <select 
                  value={item.disposalStatus}
                  onChange={(e) => onUpdateStatus(item.id, e.target.value as any)}
                  className="bg-slate-950 border border-white/10 rounded px-2 py-1 text-[9px] font-bold uppercase text-slate-400 focus:text-primary outline-none"
                >
                  <option value="In Use">In Use</option>
                  <option value="Recycled">Recycled</option>
                  <option value="E-waste">E-waste</option>
                  <option value="Decommissioned">Decommissioned</option>
                </select>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};