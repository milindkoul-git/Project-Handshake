export type AgreementStatus = 'Active' | 'Terminated';

export type HealthStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Review Overdue' | 'Terminated';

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
  history: HistoryEvent[];
  complianceChecklist: ComplianceItem[];
  documents: AgreementDocument[];
  partnerLocation?: { lat: number; lng: number; name: string };
}

export interface SystemAlert {
  id: string;
  type: 'Critical' | 'Warning' | 'Info';
  message: string;
  timestamp: string;
  agreementId?: string;
}