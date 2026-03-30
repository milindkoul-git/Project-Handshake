import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent, SystemAlert, SensitivityLevel, ComplianceItem } from '../types/agreement';
import { addDays, isBefore, parseISO, differenceInDays } from 'date-fns';

const STORAGE_KEY = 'handshake_agreements_v3';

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

export const calculateRiskScore = (agreement: DataSharingAgreement): number => {
  if (agreement.status === 'Terminated') return 0;
  
  let score = 0;
  const now = new Date();
  const end = parseISO(agreement.endDate);
  const review = parseISO(agreement.reviewDate);
  
  const sensitivityWeights: Record<SensitivityLevel, number> = {
    'Low': 10,
    'Medium': 25,
    'High': 45,
    'Critical': 60
  };
  score += sensitivityWeights[agreement.sensitivity || 'Low'];

  const daysToExpiry = differenceInDays(end, now);
  if (daysToExpiry < 0) score += 40;
  else if (daysToExpiry < 30) score += 25;
  else if (daysToExpiry < 90) score += 10;

  if (isBefore(review, now)) score += 20;

  // Checklist penalty
  const incompleteItems = agreement.complianceChecklist?.filter(i => !i.completed).length || 0;
  score += incompleteItems * 5;

  return Math.min(score, 100);
};

const DEFAULT_CHECKLIST: Omit<ComplianceItem, 'id' | 'updatedAt'>[] = [
  { task: 'Legal Department Approval', completed: false },
  { task: 'Security Infrastructure Audit', completed: false },
  { task: 'Data Privacy Impact Assessment', completed: false },
  { task: 'Encryption Protocol Verification', completed: false }
];

export const useAgreements = () => {
  const [agreements, setAgreements] = useState<DataSharingAgreement[]>([]);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    let currentAgreements: DataSharingAgreement[] = [];
    
    if (saved) {
      currentAgreements = JSON.parse(saved);
    } else {
      currentAgreements = [
        {
          id: '1',
          partnerOrganization: 'NASA',
          hostOrganization: 'ESA',
          dataType: 'Orbital Tracking Data',
          startDate: '2023-01-01',
          endDate: '2025-12-31',
          reviewDate: '2024-12-01',
          conditions: 'Internal use only. No third-party sharing.',
          status: 'Active',
          sensitivity: 'High',
          riskScore: 0,
          complianceChecklist: DEFAULT_CHECKLIST.map(item => ({ ...item, id: crypto.randomUUID(), updatedAt: new Date().toISOString() })),
          documents: [{ id: 'd1', name: 'MOU_NASA_ESA_2023.pdf', type: 'PDF', uploadDate: '2023-01-05', size: '2.4MB' }],
          history: [{ id: 'h1', timestamp: new Date().toISOString(), action: 'Created', details: 'Initial agreement established' }],
          partnerLocation: { lat: 38.89, lng: -77.03, name: 'Washington D.C.' }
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
          sensitivity: 'Medium',
          riskScore: 0,
          complianceChecklist: DEFAULT_CHECKLIST.map(item => ({ ...item, id: crypto.randomUUID(), updatedAt: new Date().toISOString() })),
          documents: [],
          history: [{ id: 'h2', timestamp: new Date().toISOString(), action: 'Created', details: 'Initial agreement established' }],
          partnerLocation: { lat: 33.92, lng: -118.32, name: 'Hawthorne, CA' }
        }
      ];
    }

    const updated = currentAgreements.map(a => ({
      ...a,
      riskScore: calculateRiskScore(a)
    }));
    
    setAgreements(updated);
    generateAlerts(updated);
  }, []);

  const generateAlerts = (data: DataSharingAgreement[]) => {
    const newAlerts: SystemAlert[] = [];
    data.forEach(a => {
      const health = calculateHealthStatus(a);
      if (health === 'Expired') {
        newAlerts.push({
          id: crypto.randomUUID(),
          type: 'Critical',
          message: `SECURITY ALERT: ${a.partnerOrganization} agreement for ${a.dataType} has EXPIRED.`,
          timestamp: new Date().toISOString(),
          agreementId: a.id
        });
      } else if (health === 'Expiring Soon') {
        newAlerts.push({
          id: crypto.randomUUID(),
          type: 'Warning',
          message: `RENEWAL REQUIRED: ${a.partnerOrganization} agreement expires in < 30 days.`,
          timestamp: new Date().toISOString(),
          agreementId: a.id
        });
      }
    });
    setAlerts(newAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  };

  const saveAgreements = (newAgreements: DataSharingAgreement[]) => {
    const withScores = newAgreements.map(a => ({ ...a, riskScore: calculateRiskScore(a) }));
    setAgreements(withScores);
    generateAlerts(withScores);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withScores));
  };

  const addAgreement = (agreement: Omit<DataSharingAgreement, 'id' | 'history' | 'riskScore' | 'complianceChecklist' | 'documents'>) => {
    const newAgreement: DataSharingAgreement = {
      ...agreement,
      id: crypto.randomUUID(),
      riskScore: 0,
      complianceChecklist: DEFAULT_CHECKLIST.map(item => ({ ...item, id: crypto.randomUUID(), updatedAt: new Date().toISOString() })),
      documents: [],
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
        const historyEvent: HistoryEvent = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: actionLabel || 'Updated',
          details: actionLabel ? `Action: ${actionLabel}` : `System update`,
          agreementId: a.id,
          agreementName: a.dataType
        };
        return { ...a, ...updates, history: [historyEvent, ...a.history] };
      }
      return a;
    });
    saveAgreements(newAgreements);
  };

  const toggleComplianceItem = (agreementId: string, itemId: string) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;

    const updatedChecklist = agreement.complianceChecklist.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed, updatedAt: new Date().toISOString() } : item
    );

    const item = agreement.complianceChecklist.find(i => i.id === itemId);
    updateAgreement(agreementId, { complianceChecklist: updatedChecklist }, `Checklist: ${item?.task} ${!item?.completed ? 'Completed' : 'Reopened'}`);
  };

  const getAllHistory = (): HistoryEvent[] => {
    return agreements
      .flatMap(a => a.history.map(h => ({ ...h, agreementId: a.id, agreementName: a.dataType })))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  return { agreements, alerts, addAgreement, updateAgreement, toggleComplianceItem, getAllHistory };
};