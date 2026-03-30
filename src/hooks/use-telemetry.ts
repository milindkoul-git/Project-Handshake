"use client";

import { useState, useEffect } from 'react';
import { TelemetryData } from '../types/agreement';

export const useTelemetry = () => {
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    signalStrength: 98.2,
    uplinkSpeed: 450,
    activeNodes: 12,
    debrisDensity: 0.042
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => ({
        signalStrength: Math.min(100, Math.max(90, prev.signalStrength + (Math.random() - 0.5) * 0.5)),
        uplinkSpeed: Math.max(100, prev.uplinkSpeed + (Math.random() - 0.5) * 20),
        activeNodes: prev.activeNodes, // Static for now
        debrisDensity: Math.max(0.01, prev.debrisDensity + (Math.random() - 0.5) * 0.001)
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return telemetry;
};