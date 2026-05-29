import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAppStore } from '../src/store/appStore';

vi.mock('../src/api', () => ({
  trialOrgApi: {
    list: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }),
    getCalendar: vi.fn().mockResolvedValue([]),
    getImpactStats: vi.fn().mockResolvedValue({
      totalOrgs: 0,
      totalQuotaFrozen: 0,
      totalBillingImpact: 0,
      highPotentialCount: 0,
      mediumPotentialCount: 0,
      lowPotentialCount: 0,
      featureBreakdown: []
    })
  },
  recoveryBatchApi: {
    list: vi.fn().mockResolvedValue([]),
    addOrg: vi.fn().mockResolvedValue({}),
    removeOrg: vi.fn().mockResolvedValue({})
  },
  holdRequestApi: {
    list: vi.fn().mockResolvedValue([]),
    approve: vi.fn().mockResolvedValue({}),
    reject: vi.fn().mockResolvedValue({})
  }
}));

describe('AppStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      trialOrgs: [],
      currentOrg: null,
      batches: [],
      currentBatch: null,
      holdRequests: [],
      calendarEvents: [],
      impactStats: null,
      loading: false,
      error: null
    });
  });

  it('should have correct initial state', () => {
    const state = useAppStore.getState();
    expect(state.trialOrgs).toEqual([]);
    expect(state.batches).toEqual([]);
    expect(state.loading).toBe(false);
  });

  it('should set loading state', () => {
    const { setLoading } = useAppStore.getState();
    setLoading(true);
    expect(useAppStore.getState().loading).toBe(true);
  });

  it('should set error state', () => {
    const { setError } = useAppStore.getState();
    setError('Test error');
    expect(useAppStore.getState().error).toBe('Test error');
  });
});
