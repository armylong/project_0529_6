import { TrialOrgModel } from '../src/models/TrialOrg';
import { resetDatabase, getDatabase, closeDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

describe('TrialOrgModel', () => {
  beforeAll(() => {
    resetDatabase();
    seedDatabase();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('findAll', () => {
    it('should return paginated list of trial orgs', () => {
      const result = TrialOrgModel.findAll({ page: 1, pageSize: 10 });
      
      expect(result.items.length).toBeLessThanOrEqual(10);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(10);
      expect(result.total).toBeGreaterThan(0);
    });

    it('should filter by status', () => {
      const result = TrialOrgModel.findAll({ status: 'active' });
      
      result.items.forEach(org => {
        expect(org.status).toBe('active');
      });
    });

    it('should filter by csm name', () => {
      const db = getDatabase();
      const firstOrg = db.prepare('SELECT * FROM trial_orgs LIMIT 1').get() as any;
      
      if (firstOrg) {
        const result = TrialOrgModel.findAll({ csmName: firstOrg.csm_name });
        expect(result.items.length).toBeGreaterThan(0);
        result.items.forEach(org => {
          expect(org.csmName).toBe(firstOrg.csm_name);
        });
      }
    });
  });

  describe('findByOrgSlug', () => {
    it('should return org by slug', () => {
      const db = getDatabase();
      const firstOrg = db.prepare('SELECT * FROM trial_orgs LIMIT 1').get() as any;
      
      if (firstOrg) {
        const result = TrialOrgModel.findByOrgSlug(firstOrg.org_slug);
        expect(result).not.toBeNull();
        expect(result?.orgSlug).toBe(firstOrg.org_slug);
      }
    });

    it('should return null for non-existent slug', () => {
      const result = TrialOrgModel.findByOrgSlug('non-existent-slug');
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new trial org', () => {
      const newOrg = {
        orgSlug: 'test-org-new',
        legalName: 'Test Organization',
        trialPlanCode: 'trial_pro',
        contractPotential: 'high' as const,
        csmName: 'Test CSM',
        trialStartDate: '2024-01-01',
        trialEndDate: '2024-01-31',
        status: 'active' as const
      };

      const result = TrialOrgModel.create(newOrg);
      
      expect(result.orgSlug).toBe(newOrg.orgSlug);
      expect(result.legalName).toBe(newOrg.legalName);
      expect(result.id).toBeDefined();
    });
  });

  describe('update', () => {
    it('should update an existing org', () => {
      const db = getDatabase();
      const firstOrg = db.prepare('SELECT * FROM trial_orgs LIMIT 1').get() as any;
      
      if (firstOrg) {
        const result = TrialOrgModel.update(firstOrg.org_slug, {
          legalName: 'Updated Name'
        });
        
        expect(result).not.toBeNull();
        expect(result?.legalName).toBe('Updated Name');
      }
    });
  });

  describe('getExpiringSoon', () => {
    it('should return orgs expiring within specified days', () => {
      const result = TrialOrgModel.getExpiringSoon(30);
      
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
