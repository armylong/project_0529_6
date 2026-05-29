import { HoldRequestModel } from '../src/models/HoldRequest';
import { resetDatabase, closeDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

describe('HoldRequestModel', () => {
  beforeAll(() => {
    resetDatabase();
    seedDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('findAll', () => {
    it('should return all hold requests', () => {
      const result = HoldRequestModel.findAll();
      
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by status', () => {
      const result = HoldRequestModel.findAll({ status: 'pending' });
      
      result.forEach(request => {
        expect(request.status).toBe('pending');
      });
    });
  });

  describe('create', () => {
    it('should create a new hold request', () => {
      const newRequest = {
        orgSlug: 'org_001',
        featureKey: 'api_calls',
        holdUntil: '2024-12-31',
        holdReason: 'Test reason',
        requestedBy: 'Test User'
      };

      const result = HoldRequestModel.create(newRequest);
      
      expect(result.orgSlug).toBe(newRequest.orgSlug);
      expect(result.status).toBe('pending');
    });
  });

  describe('approve', () => {
    it('should approve a pending request', () => {
      const pendingRequests = HoldRequestModel.findAll({ status: 'pending' });
      const pendingRequest = pendingRequests[0];
      
      if (pendingRequest) {
        const result = HoldRequestModel.approve(pendingRequest.id, 'Admin User');
        
        expect(result?.status).toBe('approved');
        expect(result?.reviewedBy).toBe('Admin User');
      }
    });
  });

  describe('reject', () => {
    it('should reject a pending request', () => {
      const newRequest = HoldRequestModel.create({
        orgSlug: 'org_002',
        featureKey: 'storage',
        holdUntil: '2024-12-31',
        holdReason: 'Test rejection',
        requestedBy: 'Test User'
      });

      const result = HoldRequestModel.reject(newRequest.id, 'Admin User');
      
      expect(result?.status).toBe('rejected');
      expect(result?.reviewedBy).toBe('Admin User');
    });
  });
});
