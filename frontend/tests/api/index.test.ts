import { describe, it, expect } from 'vitest';
import { trialOrgApi } from '../src/api/trialOrgs';
import { recoveryBatchApi } from '../src/api/recoveryBatches';
import { holdRequestApi } from '../src/api/holdRequests';
import { auditApi } from '../src/api/audits';

describe('API Modules', () => {
  describe('trialOrgApi', () => {
    it('should have list method', () => {
      expect(trialOrgApi.list).toBeDefined();
    });

    it('should have get method', () => {
      expect(trialOrgApi.get).toBeDefined();
    });

    it('should have getCalendar method', () => {
      expect(trialOrgApi.getCalendar).toBeDefined();
    });

    it('should have getImpactStats method', () => {
      expect(trialOrgApi.getImpactStats).toBeDefined();
    });
  });

  describe('recoveryBatchApi', () => {
    it('should have list method', () => {
      expect(recoveryBatchApi.list).toBeDefined();
    });

    it('should have addOrg method', () => {
      expect(recoveryBatchApi.addOrg).toBeDefined();
    });

    it('should have removeOrg method', () => {
      expect(recoveryBatchApi.removeOrg).toBeDefined();
    });

    it('should have execute method', () => {
      expect(recoveryBatchApi.execute).toBeDefined();
    });
  });

  describe('holdRequestApi', () => {
    it('should have list method', () => {
      expect(holdRequestApi.list).toBeDefined();
    });

    it('should have approve method', () => {
      expect(holdRequestApi.approve).toBeDefined();
    });

    it('should have reject method', () => {
      expect(holdRequestApi.reject).toBeDefined();
    });
  });

  describe('auditApi', () => {
    it('should have getTimeline method', () => {
      expect(auditApi.getTimeline).toBeDefined();
    });

    it('should have getRecent method', () => {
      expect(auditApi.getRecent).toBeDefined();
    });
  });
});
