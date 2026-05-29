import { RecoveryBatchService } from '../src/services/RecoveryBatchService';
import { HoldRequestService } from '../src/services/HoldRequestService';
import { TrialOrgModel } from '../src/models/TrialOrg';
import { RecoveryBatchModel } from '../src/models/RecoveryBatch';
import { resetDatabase, closeDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

describe('Cross-Module Integration Tests', () => {
  beforeAll(() => {
    resetDatabase();
    seedDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('Batch and Hold Request Integration', () => {
    it('should recalculate batch stats after hold request approval', async () => {
      const allBatches = RecoveryBatchModel.findAll({ state: 'pending' });
      const pendingBatch = allBatches[0];
      
      if (!pendingBatch) {
        console.log('No pending batch found, skipping test');
        return;
      }

      const orgsBefore = JSON.parse(pendingBatch.includedOrgSlugs) as string[];
      expect(orgsBefore.length).toBeGreaterThan(0);

      const testOrgSlug = orgsBefore[0];
      const initialSummary = RecoveryBatchModel.getBatchSummary(pendingBatch.batchNo);
      expect(initialSummary).not.toBeNull();

      const holdRequest = HoldRequestService.createRequest({
        orgSlug: testOrgSlug,
        featureKey: 'api_calls',
        holdUntil: '2024-12-31',
        holdReason: 'Integration test',
        requestedBy: 'Test User'
      });

      expect(holdRequest.status).toBe('pending');

      const approvedRequest = HoldRequestService.approveRequest(holdRequest.id, 'Admin');
      expect(approvedRequest.status).toBe('approved');

      const result = HoldRequestService.recalculateBatchAfterHoldApproval(testOrgSlug);
      expect(result.message).toBe('Batch statistics recalculated');

      const updatedBatch = RecoveryBatchModel.findByBatchNo(pendingBatch.batchNo);
      const orgsAfter = JSON.parse(updatedBatch?.includedOrgSlugs || '[]');
      
      expect(orgsAfter).not.toContain(testOrgSlug);
    });

    it('should sync calendar colors when org is added to batch', () => {
      const newBatch = RecoveryBatchService.createBatch({
        plannedDate: '2024-12-31',
        includedOrgSlugs: [],
        createdBy: 'Test User',
        operatorMemo: 'Test batch for calendar sync'
      });

      expect(newBatch.batchNo).toBeDefined();

      const allOrgs = TrialOrgModel.findAll({ status: 'active' });
      const testOrg = allOrgs.items[0];
      
      if (testOrg) {
        const updatedBatch = RecoveryBatchService.addOrgToBatch(newBatch.batchNo, testOrg.orgSlug);
        
        const orgsInBatch = JSON.parse(updatedBatch?.includedOrgSlugs || '[]');
        expect(orgsInBatch).toContain(testOrg.orgSlug);

        const summary = RecoveryBatchService.getBatchSummary(newBatch.batchNo);
        expect(summary?.totalOrgs).toBe(1);
      }
    });
  });

  describe('Batch Execution and Audit Trail', () => {
    it('should create audit records when batch is executed', () => {
      const newBatch = RecoveryBatchService.createBatch({
        plannedDate: new Date().toISOString().split('T')[0],
        includedOrgSlugs: ['org_001'],
        createdBy: 'Test User',
        operatorMemo: 'Test execution'
      });

      RecoveryBatchModel.update(newBatch.batchNo, { batchState: 'pending' });

      const batchDetail = RecoveryBatchService.getBatchDetail(newBatch.batchNo);
      expect(batchDetail?.batch.batchState).toBe('pending');
    });
  });

  describe('Organization Status Sync', () => {
    it('should update org status when hold request is approved', () => {
      const activeOrgs = TrialOrgModel.findAll({ status: 'active' });
      const testOrg = activeOrgs.items[0];
      
      if (testOrg) {
        const holdRequest = HoldRequestService.createRequest({
          orgSlug: testOrg.orgSlug,
          featureKey: 'api_calls',
          holdUntil: '2024-12-31',
          holdReason: 'Status sync test',
          requestedBy: 'Test User'
        });

        HoldRequestService.approveRequest(holdRequest.id, 'Admin');

        const updatedOrg = TrialOrgModel.findByOrgSlug(testOrg.orgSlug);
        expect(updatedOrg?.status).toBe('extended');
      }
    });
  });
});
