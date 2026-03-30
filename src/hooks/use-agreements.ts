import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent, SystemAlert, SensitivityLevel, ComplianceItem, LinkedHardware, OrbitalSector } from '../types/agreement';
import { addDays, isBefore, parseISO, differenceInDays, addMonths } from 'date-fns';
import { sql, initDb } from '../lib/db';
import { showError, showSuccess } from '@/utils/toast';

export const calculateHealthStatus = (agreement: DataSharingAgreement, referenceDate: Date = new Date(), allAgreements: DataSharingAgreement[] = []): HealthStatus => {
  if (agreement.status === 'Terminated') return 'Terminated';
  if (agreement.status === 'Decommissioned') return 'Decommissioned';
  
  // Conflict Detection
  const hasConflict = allAgreements.some(a => 
    a.id !== agreement.id && 
    a.status === 'Active' && 
    a.orbitalSector === agreement.orbitalSector
  );
  if (hasConflict) return 'Conflict';

  const end = parseISO(agreement.endDate);
  const review = parseISO(agreement.reviewDate);
  const thirtyDaysFromRef = addDays(referenceDate, 30);
  
  if (isBefore(end, referenceDate)) return 'Expired';
  if (isBefore(end, thirtyDaysFromRef)) return 'Expiring Soon';
  if (isBefore(review, referenceDate)) return 'Review Overdue';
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

export const calculateRiskScore = (agreement: DataSharingAgreement, referenceDate: Date = new Date()): number => {
  if (agreement.status === 'Terminated' || agreement.status === 'Decommissioned') return 0;
  let score = 0;
  const end = parseISO(agreement.endDate);
  const sensitivityWeights: Record<SensitivityLevel, number> = { 'Low': 10, 'Medium': 25, 'High': 45, 'Critical': 60 };
  score += sensitivityWeights[agreement.sensitivity || 'Low'];
  const daysToExpiry = differenceInDays(end, referenceDate);
  if (daysToExpiry < 0) score += 40;
  else if (daysToExpiry < 30) score += 25;
  if (isBefore(end, referenceDate) && !agreement.hasDecommissioningPlan) score += 30;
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
  const [isBlackoutActive, setIsBlackoutActive] = useState(false);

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
      const health = calculateHealthStatus(a, new Date(), data);
      if (health === 'Expired' && !a.hasDecommissioningPlan) {
        newAlerts.push({ id: crypto.randomUUID(), type: 'Sustainability', message: `E-WASTE RISK: ${a.partnerOrganization} expired without disposal plan.`, timestamp: new Date().toISOString(), agreementId: a.id });
      }
      if (health === 'Conflict') {
        newAlerts.push({ id: crypto.randomUUID(), type: 'Conflict', message: `ORBITAL CONFLICT: Sector ${a.orbitalSector} has multiple active protocols.`, timestamp: new Date().toISOString(), agreementId: a.id });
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
    const newHardware: LinkedHardware = { ...hardware, id: crypto.randomUUID() };
    const updatedHardware = [...(agreement.linkedHardware || []), newHardware];
    await updateAgreement(agreementId, { linkedHardware: updatedHardware }, `Hardware Added: ${hardware.name}`);
  };

  const removeHardware = async (agreementId: string, hardwareId: string) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;
    const updatedHardware = (agreement.linkedHardware || []).filter(h => h.id !== hardwareId);
    await updateAgreement(agreementId, { linkedHardware: updatedHardware }, 'Hardware Removed');
  };

  const updateHardwareStatus = async (agreementId: string, hardwareId: string, status: LinkedHardware['disposalStatus']) => {
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;
    const updatedHardware = (agreement.linkedHardware || []).map(h => 
      h.id === hardwareId ? { ...h, disposalStatus: status } : h
    );
    await updateAgreement(agreementId, { linkedHardware: updatedHardware }, `Hardware Status: ${status}`);
  };

  const toggleBlackout = (code: string) => {
    if (code === 'SIGMA-9') {
      setIsBlackoutActive(!isBlackoutActive);
      showSuccess(isBlackoutActive ? "Uplinks Restored" : "Blackout Protocol SIGMA-9 Engaged");
    } else {
      showError("Invalid Command Code");
    }
  };

  return { 
    agreements, 
    alerts, 
    isLoading, 
    isBlackoutActive,
    getAllHistory, 
    addAgreement, 
    updateAgreement, 
    addHardware,
    removeHardware,
    updateHardwareStatus,
    toggleBlackout 
  };
};