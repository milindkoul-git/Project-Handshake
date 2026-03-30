import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent, SystemAlert, SensitivityLevel, ComplianceItem, LinkedHardware } from '../types/agreement';
import { addDays, isBefore, parseISO, differenceInDays } from 'date-fns';
import { sql, initDb } from '../lib/db';
import { showError, showSuccess } from '@/utils/toast';

export const calculateHealthStatus = (agreement: DataSharingAgreement): HealthStatus => {
  if (agreement.status === 'Terminated') return 'Terminated';
  if (agreement.status === 'Decommissioned') return 'Decommissioned';
  const now = new Date();
  const end = parseISO(agreement.endDate);
  const review = parseISO(agreement.reviewDate);
  const thirtyDaysFromNow = addDays(now, 30);
  if (isBefore(end, now)) return 'Expired';
  if (isBefore(end, thirtyDaysFromNow)) return 'Expiring Soon';
  if (isBefore(review, now)) return 'Review Overdue';
  return 'Active';
};

export const calculateSustainabilityScore = (agreement: DataSharingAgreement): number => {
  let score = 50;
  if (agreement.isDebrisMitigation) score += 25;
  if (agreement.hasDecommissioningPlan) score += 15;
  const recycledHardware = agreement.linkedHardware?.filter(h => h.disposalStatus === 'Recycled').length || 0;
  const totalHardware = agreement.linkedHardware?.length || 0;
  if (totalHardware > 0) score += (recycledHardware / totalHardware) * 10;
  return Math.min(score, 100);
};

export const calculateRiskScore = (agreement: DataSharingAgreement): number => {
  if (agreement.status === 'Terminated' || agreement.status === 'Decommissioned') return 0;
  let score = 0;
  const now = new Date();
  const end = parseISO(agreement.endDate);
  const sensitivityWeights: Record<SensitivityLevel, number> = { 'Low': 10, 'Medium': 25, 'High': 45, 'Critical': 60 };
  score += sensitivityWeights[agreement.sensitivity || 'Low'];
  const daysToExpiry = differenceInDays(end, now);
  if (daysToExpiry < 0) score += 40;
  else if (daysToExpiry < 30) score += 25;
  if (isBefore(end, now) && !agreement.hasDecommissioningPlan) score += 30;
  return Math.min(score, 100);
};

const DEFAULT_CHECKLIST: Omit<ComplianceItem, 'id' | 'updatedAt'>[] = [
  { task: 'Legal Department Approval', completed: false },
  { task: 'Security Infrastructure Audit', completed: false },
  { task: 'Decommissioning Strategy Verified', completed: false },
  { task: 'Hardware Disposal Protocol Set', completed: false }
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
        riskScore: calculateRiskScore(a),
        sustainabilityScore: calculateSustainabilityScore(a)
      }));
      setAgreements(updated);
      generateAlerts(updated);
    } catch (error) {
      showError("Database connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAgreements(); }, []);

  const generateAlerts = (data: DataSharingAgreement[]) => {
    const newAlerts: SystemAlert[] = [];
    data.forEach(a => {
      const health = calculateHealthStatus(a);
      if (health === 'Expired' && !a.hasDecommissioningPlan) {
        newAlerts.push({ id: crypto.randomUUID(), type: 'Sustainability', message: `E-WASTE RISK: ${a.partnerOrganization} expired without disposal plan.`, timestamp: new Date().toISOString(), agreementId: a.id });
      }
    });
    setAlerts(newAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  };

  const getAllHistory = (): HistoryEvent[] => {
    const allHistory: HistoryEvent[] = [];
    agreements.forEach(a => {
      if (a.history) {
        a.history.forEach(h => {
          allHistory.push({
            ...h,
            agreementId: a.id,
            agreementName: a.dataType
          });
        });
      }
    });
    return allHistory.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const addAgreement = async (agreement: any) => {
    const id = crypto.randomUUID();
    const newAgreement: DataSharingAgreement = {
      ...agreement, id, riskScore: 0, sustainabilityScore: 0,
      linkedHardware: [],
      complianceChecklist: DEFAULT_CHECKLIST.map(item => ({ ...item, id: crypto.randomUUID(), updatedAt: new Date().toISOString() })),
      documents: [],
      history: [{ id: crypto.randomUUID(), timestamp: new Date().toISOString(), action: 'Created', details: 'Agreement registered' }]
    };
    try {
      await sql`INSERT INTO agreements (id, data) VALUES (${id}, ${JSON.stringify(newAgreement)})`;
      await fetchAgreements();
      showSuccess("Agreement saved.");
    } catch (error) { showError("Save failed."); }
  };

  const updateAgreement = async (id: string, updates: Partial<DataSharingAgreement>, actionLabel?: string) => {
    const agreement = agreements.find(a => a.id === id);
    if (!agreement) return;
    const historyEvent: HistoryEvent = { id: crypto.randomUUID(), timestamp: new Date().toISOString(), action: actionLabel || 'Updated', details: actionLabel || 'System update', agreementId: id, agreementName: agreement.dataType };
    const updatedAgreement = { ...agreement, ...updates, history: [historyEvent, ...agreement.history] };
    try {
      await sql`UPDATE agreements SET data = ${JSON.stringify(updatedAgreement)} WHERE id = ${id}`;
      await fetchAgreements();
    } catch (error) { showError("Update failed."); }
  };

  const addHardware = async (agreementId: string, hardware: Omit<LinkedHardware, 'id'>) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;
    const newHardware = [...(agreement.linkedHardware || []), { ...hardware, id: crypto.randomUUID() }];
    await updateAgreement(agreementId, { linkedHardware: newHardware }, `Hardware Linked: ${hardware.name}`);
    showSuccess("Hardware node registered.");
  };

  const removeHardware = async (agreementId: string, hardwareId: string) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;
    const hardware = agreement.linkedHardware.find(h => h.id === hardwareId);
    const newHardware = agreement.linkedHardware.filter(h => h.id !== hardwareId);
    await updateAgreement(agreementId, { linkedHardware: newHardware }, `Hardware Removed: ${hardware?.name}`);
  };

  const updateHardwareStatus = async (agreementId: string, hardwareId: string, status: LinkedHardware['disposalStatus']) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;
    const newHardware = agreement.linkedHardware.map(h => h.id === hardwareId ? { ...h, disposalStatus: status } : h);
    const hardware = agreement.linkedHardware.find(h => h.id === hardwareId);
    await updateAgreement(agreementId, { linkedHardware: newHardware }, `Hardware Status: ${hardware?.name} -> ${status}`);
  };

  return { agreements, alerts, isLoading, getAllHistory, addAgreement, updateAgreement, addHardware, removeHardware, updateHardwareStatus };
};