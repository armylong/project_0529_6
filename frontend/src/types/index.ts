export interface TrialOrg {
  id: number;
  orgSlug: string;
  legalName: string;
  trialPlanCode: string;
  contractPotential: 'high' | 'medium' | 'low';
  csmName: string;
  trialStartDate: string;
  trialEndDate: string;
  status: 'active' | 'expired' | 'recovered' | 'extended';
  createdAt: string;
  updatedAt: string;
}

export interface FeatureQuota {
  id: number;
  orgSlug: string;
  featureKey: string;
  quotaCap: number;
  usageNow: number;
  unitName: string;
  billingImpact: number;
  status: 'active' | 'frozen' | 'recovered';
  createdAt: string;
  updatedAt: string;
}

export interface RecoveryBatch {
  id: number;
  batchNo: string;
  plannedDate: string;
  includedOrgSlugs: string;
  batchState: 'draft' | 'pending' | 'processing' | 'completed' | 'cancelled';
  operatorMemo: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface HoldRequest {
  id: number;
  orgSlug: string;
  featureKey: string;
  holdUntil: string;
  holdReason: string;
  requestedBy: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecoveryAudit {
  id: number;
  batchNo: string;
  orgSlug: string;
  featureKey: string;
  beforeQuota: number;
  afterQuota: number;
  actionType: 'freeze' | 'recover' | 'extend';
  actionAt: string;
  operator: string;
  memo: string;
  createdAt: string;
}

export interface CalendarEvent {
  date: string;
  orgSlug: string;
  orgName: string;
  eventType: 'trial_end' | 'hold_expiry' | 'batch_execution';
  batchNo?: string;
  status: string;
}

export interface BatchSummary {
  batchNo: string;
  plannedDate: string;
  totalOrgs: number;
  pendingActions: number;
  completedActions: number;
  highPotentialCount: number;
  totalBillingImpact: number;
}

export interface ImpactStats {
  totalOrgs: number;
  totalQuotaFrozen: number;
  totalBillingImpact: number;
  highPotentialCount: number;
  mediumPotentialCount: number;
  lowPotentialCount: number;
  featureBreakdown: FeatureBreakdownItem[];
}

export interface FeatureBreakdownItem {
  featureKey: string;
  orgCount: number;
  totalQuota: number;
  totalUsage: number;
  billingImpact: number;
}

export interface AuditTimelineItem {
  id: number;
  batchNo: string;
  orgSlug: string;
  orgName: string;
  featureKey: string;
  actionType: string;
  beforeQuota: number;
  afterQuota: number;
  operator: string;
  actionAt: string;
  memo: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface OrgDetail {
  org: TrialOrg;
  quotas: FeatureQuota[];
  holdRequests: HoldRequest[];
  audits: RecoveryAudit[];
}

export interface BatchDetail {
  batch: RecoveryBatch;
  orgs: (TrialOrg & { quotas: FeatureQuota[]; totalBillingImpact: number })[];
  summary: BatchSummary;
  audits: RecoveryAudit[];
}
