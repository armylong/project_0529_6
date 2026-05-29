import { RecoveryBatchModel } from '../src/models/RecoveryBatch';
import { resetDatabase, closeDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

describe('RecoveryBatchModel', () => {
  beforeAll(() => {
    resetDatabase();
    seedDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('findAll', () => {
    it('should return all batches', () => {
      const result = RecoveryBatchModel.findAll();
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should filter by state', () => {
      const result = RecoveryBatchModel.findAll({ state: 'pending' });
      
      result.forEach(batch => {
        expect(batch.batchState).toBe('pending');
      });
    });
  });

  describe('findByBatchNo', () => {
    it('should return batch by batch number', () => {
      const allBatches = RecoveryBatchModel.findAll();
      const firstBatch = allBatches[0];
      
      if (firstBatch) {
        const result = RecoveryBatchModel.findByBatchNo(firstBatch.batchNo);
        expect(result).not.toBeNull();
        expect(result?.batchNo).toBe(firstBatch.batchNo);
      }
    });
  });

  describe('create', () => {
    it('should create a new batch', () => {
      const newBatch = {
        batchNo: 'BATCH-TEST-001',
        plannedDate: '2024-12-31',
        includedOrgSlugs: JSON.stringify(['org_001', 'org_002']),
        createdBy: 'Test User',
        operatorMemo: 'Test batch'
      };

      const result = RecoveryBatchModel.create(newBatch);
      
      expect(result.batchNo).toBe(newBatch.batchNo);
      expect(result.plannedDate).toBe(newBatch.plannedDate);
    });
  });

  describe('addOrgToBatch', () => {
    it('should add org to batch', () => {
      const allBatches = RecoveryBatchModel.findAll({ state: 'draft' });
      const draftBatch = allBatches[0];
      
      if (draftBatch) {
        const result = RecoveryBatchModel.addOrgToBatch(draftBatch.batchNo, 'new-test-org');
        
        const orgs = JSON.parse(result?.includedOrgSlugs || '[]');
        expect(orgs).toContain('new-test-org');
      }
    });
  });

  describe('removeOrgFromBatch', () => {
    it('should remove org from batch', () => {
      const allBatches = RecoveryBatchModel.findAll({ state: 'draft' });
      const draftBatch = allBatches[0];
      
      if (draftBatch) {
        const orgsBefore = JSON.parse(draftBatch.includedOrgSlugs);
        if (orgsBefore.length > 0) {
          const orgToRemove = orgsBefore[0];
          const result = RecoveryBatchModel.removeOrgFromBatch(draftBatch.batchNo, orgToRemove);
          
          const orgsAfter = JSON.parse(result?.includedOrgSlugs || '[]');
          expect(orgsAfter).not.toContain(orgToRemove);
        }
      }
    });
  });

  describe('getBatchSummary', () => {
    it('should return batch summary', () => {
      const allBatches = RecoveryBatchModel.findAll();
      const firstBatch = allBatches[0];
      
      if (firstBatch) {
        const result = RecoveryBatchModel.getBatchSummary(firstBatch.batchNo);
        
        expect(result).not.toBeNull();
        expect(result?.batchNo).toBe(firstBatch.batchNo);
        expect(result?.totalOrgs).toBeGreaterThan(0);
      }
    });
  });
});
