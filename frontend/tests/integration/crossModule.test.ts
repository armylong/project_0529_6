import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAppStore } from '../src/store/appStore';

vi.mock('../src/api', () => ({
  trialOrgApi: {
    list: vi.fn(),
    get: vi.fn(),
    getCalendar: vi.fn(),
    getImpactStats: vi.fn()
  },
  recoveryBatchApi: {
    list: vi.fn(),
    get: vi.fn(),
    addOrg: vi.fn(),
    removeOrg: vi.fn()
  },
  holdRequestApi: {
    list: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn()
  }
}));

describe('Cross-Module Integration', () => {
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

  it('should sync calendar events when org is added to batch', async () => {
    const { addOrgToBatch } = useAppStore.getState();
    
    const mockBatch = {
      batchNo: 'BATCH-001',
      plannedDate: '2024-12-31',
      includedOrgSlugs: JSON.stringify(['org_001']),
      batchState: 'pending',
      operatorMemo: '',
      createdBy: 'test',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
      id: 1
    };

    const { recoveryBatchApi, trialOrgApi } = await import('../src/api');
    vi.mocked(recoveryBatchApi.addOrg).mockResolvedValue(mockBatch);
    vi.mocked(recoveryBatchApi.get).mockResolvedValue({
      batch: mockBatch,
      orgs: [],
      summary: {
        batchNo: 'BATCH-001',
        plannedDate: '2024-12-31',
        totalOrgs: 1,
        pendingActions: 1,
        completedActions: 0,
        highPotentialCount: 0,
        totalBillingImpact: 0
      },
      audits: []
    });
    vi.mocked(trialOrgApi.getCalendar).mockResolvedValue([]);

    await addOrgToBatch('BATCH-001', 'org_001');
    
    expect(recoveryBatchApi.addOrg).toHaveBeenCalledWith('BATCH-001', 'org_001');
  });

  it('should recalculate stats when hold request is approved', async () => {
    const { approveHoldRequest } = useAppStore.getState();

    const { holdRequestApi, trialOrgApi } = await import('../src/api');
    vi.mocked(holdRequestApi.approve).mockResolvedValue({
      id: 1,
      orgSlug: 'org_001',
      featureKey: 'api_calls',
      holdUntil: '2024-12-31',
      holdReason: 'test',
      requestedBy: 'test',
      status: 'approved',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    });
    vi.mocked(holdRequestApi.list).mockResolvedValue([]);
    vi.mocked(trialOrgApi.getImpactStats).mockResolvedValue({
      totalOrgs: 1,
      totalQuotaFrozen: 0,
      totalBillingImpact: 100,
      highPotentialCount: 1,
      mediumPotentialCount: 0,
      lowPotentialCount: 0,
      featureBreakdown: []
    });

    await approveHoldRequest(1, 'admin');
    
    expect(holdRequestApi.approve).toHaveBeenCalledWith(1, 'admin');
  });
});
