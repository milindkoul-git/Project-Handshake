export type AgreementStatus = 'Active' | 'Terminated' | 'Decommissioned';

export type HealthStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Review Overdue' | 'Terminated' | 'Decommissioned';

export type SensitivityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ComplianceItem {
  id: string;
  task: string;
  completed: boolean;
  updatedAt: string;
}

export interface AgreementDocument {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  size: string;
}

export interface HistoryEvent {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  agreementId?: string;
  agreementName?: string;
}

export interface LinkedHardware {
  id: string;
  name: string;
  type: string;
  serialNumber: string;
  eolDate: string;
  disposalStatus: 'In Use' | 'Recycled' | 'E-waste' | 'Decommissioned';
}

export interface DataSharingAgreement {
  id: string;
  partnerOrganization: string;
  hostOrganization: string;
  dataType: string;
  startDate: string;
  endDate: string;
  reviewDate: string;
  conditions: string;
  status: AgreementStatus;
  sensitivity: SensitivityLevel;
  riskScore: number;
  sustainabilityScore: number;
  isDebrisMitigation: boolean;
  assetMassKg: number;
  hasDecommissioningPlan: boolean;
  history: HistoryEvent[];
  complianceChecklist: ComplianceItem[];
  documents: AgreementDocument[];
  linkedHardware: LinkedHardware[];
  partnerLocation?: { lat: number; lng: number; name: string };
}

export interface SystemAlert {
  id: string;
  type: 'Critical' | 'Warning' | 'Info' | 'Sustainability';
  message: string;
  timestamp: string;
  agreementId?: string;
}