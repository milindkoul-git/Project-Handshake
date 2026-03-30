export type AgreementStatus = 'Active' | 'Terminated';

export type HealthStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Review Overdue' | 'Terminated';

export type SensitivityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface HistoryEvent {
  id: string;
  timestamp: string;
  action: string;
  details: string;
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
  riskScore: number; // 0-100
  history: HistoryEvent[];
  partnerLocation?: { lat: number; lng: number; name: string };
}

export interface SystemAlert {
  id: string;
  type: 'Critical' | 'Warning' | 'Info';
  message: string;
  timestamp: string;
  agreementId?: string;
}