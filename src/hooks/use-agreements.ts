import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent, SystemAlert, SensitivityLevel, ComplianceItem } from '../types/agreement';
import { addDays, isBefore, parseISO, differenceInDays } from 'date-fns';
import { sql, initDb } from '../lib/db';
import { showError, showSuccess } from '@/utils/toast';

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
  const [isLoading, setIsLoading] = useState(true);

  const fetchAgreements = async () => {
    try {
      setIsLoading(true);
      await initDb();
      const result = await sql`SELECT data FROM agreements ORDER BY created_at DESC`;
      const loadedAgreements = result.map(row => row.data as DataSharingAgreement);
      
      const updated = loadedAgreements.map(a => ({
        ...a,
        riskScore: calculateRiskScore(a)
      }));
      
      setAgreements(updated);
      generateAlerts(updated);
    } catch (error) {
      console.error("Failed to fetch agreements:", error);
      showError("Failed to connect to the database.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgreements();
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

  const addAgreement = async (agreement: Omit<DataSharingAgreement, 'id' | 'history' | 'riskScore' | 'complianceChecklist' | 'documents'>) => {
    const id = crypto.randomUUID();
    const newAgreement: DataSharingAgreement = {
      ...agreement,
      id,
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

    try {
      await sql`
        INSERT INTO agreements (id, data) 
        VALUES (${id}, ${JSON.stringify(newAgreement)})
      `;
      await fetchAgreements();
      showSuccess("Agreement saved to database.");
    } catch (error) {
      console.error("Failed to add agreement:", error);
      showError("Failed to save agreement.");
    }
  };

  const updateAgreement = async (id: string, updates: Partial<DataSharingAgreement>, actionLabel?: string) => {
    const agreement = agreements.find(a => a.id === id);
    if (!agreement) return;

    const historyEvent: HistoryEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: actionLabel || 'Updated',
      details: actionLabel ? `Action: ${actionLabel}` : `System update`,
      agreementId: id,
      agreementName: agreement.dataType
    };

    const updatedAgreement = { 
      ...agreement, 
      ...updates, 
      history: [historyEvent, ...agreement.history] 
    };

    try {
      await sql`
        UPDATE agreements 
        SET data = ${JSON.stringify(updatedAgreement)} 
        WHERE id = ${id}
      `;
      await fetchAgreements();
    } catch (error) {
      console.error("Failed to update agreement:", error);
      showError("Failed to update database.");
    }
  };

  const toggleComplianceItem = async (agreementId: string, itemId: string) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;

    const updatedChecklist = agreement.complianceChecklist.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed, updatedAt: new Date().toISOString() } : item
    );

    const item = agreement.complianceChecklist.find(i => i.id === itemId);
    await updateAgreement(agreementId, { complianceChecklist: updatedChecklist }, `Checklist: ${item?.task} ${!item?.completed ? 'Completed' : 'Reopened'}`);
  };

  const getAllHistory = (): HistoryEvent[] => {
    return agreements
      .flatMap(a => a.history.map(h => ({ ...h, agreementId: a.id, agreementName: a.dataType })))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  return { agreements, alerts, isLoading, addAgreement, updateAgreement, toggleComplianceItem, getAllHistory };
};