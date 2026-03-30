import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent } from '../types/agreement';
import { addDays, isBefore, isAfter, parseISO } from 'date-fns';

const STORAGE_KEY = 'handshake_agreements';

export const calculateHealthStatus = (agreement: DataSharingAgreement): HealthStatus => {
  if (agreement.status === 'Terminated') return 'Terminated';
  
  const now = new Date();
  const end = parseISO(agreement.endDate);
  const review = parseISO(agreement.reviewDate);
  const thirtyDaysFromNow = addDays(now, 30);

  if (isBefore(end, now)) return 'Expired';
  if (isBefore(end, thirtyDaysFromNow)) return 'Expiring Soon';
  if (isBefore(review, now)) return 'Review Overdue';
  
  return 'Active';
};

export const useAgreements = () => {
  const [agreements, setAgreements] = useState<DataSharingAgreement[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setAgreements(JSON.parse(saved));
    } else {
      // Initial mock data
      const mockData: DataSharingAgreement[] = [
        {
          id: '1',
          partnerOrganization: 'NASA',
          hostOrganization: 'ESA',
          dataType: 'Orbital Tracking Data',
          startDate: '2023-01-01',
          endDate: '2024-12-31',
          reviewDate: '2024-06-01',
          conditions: 'Internal use only. No third-party sharing.',
          status: 'Active',
          history: [{ id: 'h1', timestamp: new Date().toISOString(), action: 'Created', details: 'Initial agreement established' }]
        },
        {
          id: '2',
          partnerOrganization: 'SpaceX',
          hostOrganization: 'NOAA',
          dataType: 'Satellite Imagery',
          startDate: '2023-05-01',
          endDate: '2024-04-15',
          reviewDate: '2024-03-01',
          conditions: 'Commercial use permitted for weather forecasting.',
          status: 'Active',
          history: [{ id: 'h2', timestamp: new Date().toISOString(), action: 'Created', details: 'Initial agreement established' }]
        }
      ];
      setAgreements(mockData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockData));
    }
  }, []);

  const saveAgreements = (newAgreements: DataSharingAgreement[]) => {
    setAgreements(newAgreements);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newAgreements));
  };

  const addAgreement = (agreement: Omit<DataSharingAgreement, 'id' | 'history'>) => {
    const newAgreement: DataSharingAgreement = {
      ...agreement,
      id: crypto.randomUUID(),
      history: [{
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Created',
        details: 'Agreement registered in system'
      }]
    };
    saveAgreements([...agreements, newAgreement]);
  };

  const updateAgreement = (id: string, updates: Partial<DataSharingAgreement>, actionLabel?: string) => {
    const newAgreements = agreements.map(a => {
      if (a.id === id) {
        const changedFields = Object.keys(updates).filter(key => updates[key as keyof DataSharingAgreement] !== a[key as keyof DataSharingAgreement]);
        if (changedFields.length === 0 && !actionLabel) return a;

        const historyEvent: HistoryEvent = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: actionLabel || 'Updated',
          details: actionLabel ? `Action: ${actionLabel}` : `Changed: ${changedFields.join(', ')}`
        };
        return { ...a, ...updates, history: [historyEvent, ...a.history] };
      }
      return a;
    });
    saveAgreements(newAgreements);
  };

  return { agreements, addAgreement, updateAgreement };
};