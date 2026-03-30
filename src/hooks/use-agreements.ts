import { useState, useEffect } from 'react';
import { DataSharingAgreement, HealthStatus, HistoryEvent, SystemAlert, SensitivityLevel, ComplianceItem, LinkedHardware } from '../types/agreement';
import { addDays, isBefore, parseISO, differenceInDays, addMonths } from 'date-fns';
import { sql, initDb } from '../lib/db';
import { showError, showSuccess } from '@/utils/toast';

export const calculateHealthStatus = (agreement: DataSharingAgreement, referenceDate: Date = new Date()): HealthStatus => {
  if (agreement.status === 'Terminated') return 'Terminated';
  if (agreement.status === 'Decommissioned') return 'Decommissioned';
  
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
      const health = calculateHealthStatus(a);
      
      if (health === 'Expired' && !a.hasDecommissioningPlan) {
        newAlerts.push({ 
          id: crypto.randomUUID(), 
          type: 'Critical', 
          message: `SUSTAINABILITY BREACH: ${a.partnerOrganization} asset (${a.dataType}) expired without a verified decommissioning plan. High debris risk.`, 
          timestamp: new Date().toISOString(), 
          agreementId: a.id 
        });
      } else if (health === 'Expired') {
        newAlerts.push({ 
          id: crypto.randomUUID(), 
          type: 'Warning', 
          message: `EXPIRATION ALERT: Protocol with ${a.partnerOrganization} has expired. Immediate decommissioning or renewal required.`, 
          timestamp: new Date().toISOString(), 
          agreementId: a.id 
        });
      } else if (health === 'Expiring Soon') {
        newAlerts.push({ 
          id: crypto.randomUUID(), 
          type: 'Warning', 
          message: `UPCOMING EXPIRY: ${a.partnerOrganization} agreement ends in < 30 days. Initiate renewal sequence.`, 
          timestamp: new Date().toISOString(), 
          agreementId: a.id 
        });
      } else if (health === 'Review Overdue') {
        newAlerts.push({ 
          id: crypto.randomUUID(), 
          type: 'Info', 
          message: `COMPLIANCE DRIFT: Annual review for ${a.partnerOrganization} is overdue.`, 
          timestamp: new Date().toISOString(), 
          agreementId: a.id 
        });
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

  const seedSampleData = async () => {
    const samples = [
      {
        partnerOrganization: "SpaceX",
        hostOrganization: "Orbital Dynamics",
        dataType: "Starlink Mesh Telemetry",
        startDate: "2024-03-01",
        endDate: "2026-03-01",
        reviewDate: "2025-03-01",
        status: "Active",
        sensitivity: "High",
        riskScore: 30,
        sustainabilityScore: 90,
        isDebrisMitigation: true,
        assetMassKg: 260,
        hasDecommissioningPlan: true,
      },
      {
        partnerOrganization: "Blue Origin",
        hostOrganization: "Orbital Dynamics",
        dataType: "New Glenn Stage Recovery",
        startDate: "2024-05-01",
        endDate: "2027-05-01",
        reviewDate: "2025-05-01",
        status: "Active",
        sensitivity: "Medium",
        riskScore: 25,
        sustainabilityScore: 95,
        isDebrisMitigation: true,
        assetMassKg: 15000,
        hasDecommissioningPlan: true,
      },
      {
        partnerOrganization: "ISRO",
        hostOrganization: "Orbital Dynamics",
        dataType: "Gaganyaan Life Support",
        startDate: "2024-01-15",
        endDate: "2025-01-15",
        reviewDate: "2024-07-15",
        status: "Active",
        sensitivity: "Critical",
        riskScore: 10,
        sustainabilityScore: 88,
        isDebrisMitigation: true,
        assetMassKg: 3700,
        hasDecommissioningPlan: true,
      }
    ];

    try {
      for (const sample of samples) {
        await addAgreement(sample);
      }
      showSuccess("Sample orbital data injected into registry.");
    } catch (error) {
      showError("Injection failed.");
    }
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

  const deleteAgreement = async (id: string) => {
    try {
      await sql`DELETE FROM agreements WHERE id = ${id}`;
      await fetchAgreements();
    } catch (error) {
      showError("Purge failed.");
      throw error;
    }
  };

  const toggleBlackout = (code: string) => {
    if (code === 'SIGMA-9') {
      setIsBlackoutActive(!isBlackoutActive);
      showSuccess(isBlackoutActive ? "Uplinks Restored" : "Blackout Protocol SIGMA-9 Engaged");
    } else if (code === 'SAMPLE') {
      seedSampleData();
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
    deleteAgreement,
    toggleBlackout 
  };
};