export const API_ENDPOINTS = {
  TRIAL_ORGS: '/api/trial-orgs',
  RECOVERY_BATCHES: '/api/recovery-batches',
  HOLD_REQUESTS: '/api/hold-requests',
  AUDITS: '/api/audits',
  STATS: '/api/stats'
} as const;

export const ROUTES = {
  DASHBOARD: '/dashboard',
  BATCHES: '/batches',
  BATCH_DETAIL: '/batches/:batchNo',
  ORG_DETAIL: '/orgs/:orgSlug',
  HOLD_REQUESTS: '/hold-requests',
  AUDITS: '/audits'
} as const;

export const QUERY_KEYS = {
  TRIAL_ORGS: 'trial-orgs',
  TRIAL_ORG: 'trial-org',
  BATCHES: 'batches',
  BATCH: 'batch',
  HOLD_REQUESTS: 'hold-requests',
  CALENDAR_EVENTS: 'calendar-events',
  IMPACT_STATS: 'impact-stats',
  AUDIT_TIMELINE: 'audit-timeline'
} as const;

export const STORAGE_KEYS = {
  THEME: 'theme',
  USER_PREFERENCES: 'user-preferences'
} as const;
