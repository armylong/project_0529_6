export const FEATURE_KEYS = {
  API_CALLS: 'api_calls',
  STORAGE: 'storage',
  USERS: 'users',
  PROJECTS: 'projects',
  REPORTS: 'reports'
} as const;

export const BATCH_STATES = {
  DRAFT: 'draft',
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const;

export const ORG_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  RECOVERED: 'recovered',
  EXTENDED: 'extended'
} as const;

export const QUOTA_STATUS = {
  ACTIVE: 'active',
  FROZEN: 'frozen',
  RECOVERED: 'recovered'
} as const;

export const HOLD_REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
} as const;

export const POTENTIAL_LEVELS = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
} as const;

export const ACTION_TYPES = {
  FREEZE: 'freeze',
  RECOVER: 'recover',
  EXTEND: 'extend'
} as const;
