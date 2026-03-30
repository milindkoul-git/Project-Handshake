"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, X, ChevronRight, Zap, ShieldAlert, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface VoidConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  onCommand: (cmd: string) => void;
}

export const VoidConsole = ({ isOpen, onClose, onCommand }: VoidConsoleProps) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<{ type: 'cmd' | 'res' | 'err', text: string }[]>([
    { type: 'res', text: 'VOID CONSOLE v4.0.2 - SECURE UPLINK ESTABLISHED' },
    { type: 'res', text: 'TYPE "HELP" FOR AVAILABLE COMMANDS' }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim().toUpperCase();
    setHistory(prev => [...prev, { type: 'cmd', text: input }]);
    
    // Process local commands
    if (cmd === 'HELP') {
      setHistory(prev => [...prev, { type: 'res', text: 'AVAILABLE: SIGMA-9 (BLACKOUT), CLEAR, STATUS, SCAN, EXIT' }]);
    } else if (cmd === 'CLEAR') {
      setHistory([]);
    } else if (cmd === 'STATUS') {
      setHistory(prev => [...prev, { type: 'res', text: 'SYSTEM: NOMINAL | UPLINK: 99.8% | DEBRIS: LOW' }]);
    } else if (cmd === 'SCAN') {
      setHistory(prev => [...prev, { type: 'res', text: 'SCANNING ORBITAL SECTORS... NO CONFLICTS DETECTED.' }]);
    } else if (cmd === 'EXIT') {
      onClose();
    } else {
      onCommand(cmd);
      setHistory(prev => [...prev, { type: 'res', text: `EXECUTING: ${cmd}...` }]);
    }

    setInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-20 right-6 w-96 h-[450px] glass-panel rounded-2xl border-primary/30 shadow-[0_0_50px_rgba(14,165,233,0.2)] z-[100] flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-primary/5">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-primary animate-pulse" />
              <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Void Console</span>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>

          <div 
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto telemetry-font text-[11px] space-y-2 scrollbar-hide"
          >
            {history.map((item, i) => (
              <div key={i} className={cn(
                "flex gap-2",
                item.type === 'cmd' ? "text-primary" : item.type === 'err' ? "text-rose-500" : "text-slate-400"
              )}>
                {item.type === 'cmd' && <ChevronRight size={12} className="mt-0.5 shrink-0" />}
                <span className="break-all">{item.text}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCommand} className="p-4 bg-black/40 border-t border-white/5">
            <div className="flex items-center gap-2">
              <ChevronRight size={14} className="text-primary" />
              <input 
                autoFocus
                value={input}
                onChange={e => setInput(e.target.value)}
                className="bg-transparent border-none outline-none text-[11px] text-white telemetry-font w-full placeholder:text-slate-700"
                placeholder="ENTER COMMAND..."
              />
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};