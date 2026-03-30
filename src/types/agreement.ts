export type AgreementStatus = 'Active' | 'Terminated';

export type HealthStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Review Overdue' | 'Terminated';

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
  history: HistoryEvent[];
}