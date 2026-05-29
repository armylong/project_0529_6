import { TrialOrgModel } from '../models/TrialOrg';
import { FeatureQuotaModel } from '../models/FeatureQuota';
import { RecoveryBatchModel } from '../models/RecoveryBatch';
import { HoldRequestModel } from '../models/HoldRequest';
import { RecoveryAuditModel } from '../models/RecoveryAudit';
import { TrialOrg, FeatureQuota, CalendarEvent, ImpactStats, FeatureBreakdownItem } from '../types';

export class TrialOrgService {
  static getOrgList(options?: {
    status?: string;
    csmName?: string;
    potential?: string;
    page?: number;
    pageSize?: number;
  }) {
    return TrialOrgModel.findAll(options);
  }

  static getOrgDetail(orgSlug: string) {
    const org = TrialOrgModel.findByOrgSlug(orgSlug);
    if (!org) return null;

    const quotas = FeatureQuotaModel.findByOrgSlug(orgSlug);
    const holdRequests = HoldRequestModel.findByOrgAndFeature(orgSlug, '');
    const audits = RecoveryAuditModel.findByOrgSlug(orgSlug);

    return {
      org,
      quotas,
      holdRequests: holdRequests.filter(h => h.featureKey === ''),
      audits
    };
  }

  static getOrgWithQuotas(orgSlug: string) {
    const org = TrialOrgModel.findByOrgSlug(orgSlug);
    if (!org) return null;

    const quotas = FeatureQuotaModel.findByOrgSlug(orgSlug);
    const totalBillingImpact = FeatureQuotaModel.getTotalBillingImpact(orgSlug);

    return {
      ...org,
      quotas,
      totalBillingImpact
    };
  }

  static createOrg(data: Omit<TrialOrg, 'id' | 'createdAt' | 'updatedAt'>) {
    return TrialOrgModel.create(data);
  }

  static updateOrg(orgSlug: string, data: Partial<TrialOrg>) {
    return TrialOrgModel.update(orgSlug, data);
  }

  static deleteOrg(orgSlug: string) {
    return TrialOrgModel.delete(orgSlug);
  }

  static getCalendarEvents(startDate: string, endDate: string): CalendarEvent[] {
    const orgs = TrialOrgModel.findByDateRange(startDate, endDate);
    const events: CalendarEvent[] = [];

    for (const org of orgs) {
      events.push({
        date: org.trialEndDate,
        orgSlug: org.orgSlug,
        orgName: org.legalName,
        eventType: 'trial_end',
        status: org.status
      });
    }

    const db = require('../database/connection').getDatabase();
    const batches = db.prepare(`
      SELECT * FROM recovery_batches 
      WHERE date(planned_date) >= ? AND date(planned_date) <= ?
    `).all(startDate, endDate) as any[];

    for (const batch of batches) {
      const orgSlugs = JSON.parse(batch.included_org_slugs) as string[];
      for (const orgSlug of orgSlugs) {
        const org = TrialOrgModel.findByOrgSlug(orgSlug);
        if (org) {
          events.push({
            date: batch.planned_date,
            orgSlug: org.orgSlug,
            orgName: org.legalName,
            eventType: 'batch_execution',
            batchNo: batch.batch_no,
            status: batch.batch_state
          });
        }
      }
    }

    const holdRequests = HoldRequestModel.findAll({ status: 'approved' });
    for (const hold of holdRequests) {
      if (hold.holdUntil >= startDate && hold.holdUntil <= endDate) {
        const org = TrialOrgModel.findByOrgSlug(hold.orgSlug);
        if (org) {
          events.push({
            date: hold.holdUntil,
            orgSlug: org.orgSlug,
            orgName: org.legalName,
            eventType: 'hold_expiry',
            status: 'hold'
          });
        }
      }
    }

    return events.sort((a, b) => a.date.localeCompare(b.date));
  }

  static getImpactStats(orgSlugs?: string[]): ImpactStats {
    let orgs: TrialOrg[];
    if (orgSlugs && orgSlugs.length > 0) {
      orgs = orgSlugs.map(slug => TrialOrgModel.findByOrgSlug(slug)).filter((o): o is TrialOrg => o !== null);
    } else {
      orgs = TrialOrgModel.findAll().items;
    }

    const highPotentialCount = orgs.filter(o => o.contractPotential === 'high').length;
    const mediumPotentialCount = orgs.filter(o => o.contractPotential === 'medium').length;
    const lowPotentialCount = orgs.filter(o => o.contractPotential === 'low').length;

    let totalQuotaFrozen = 0;
    let totalBillingImpact = 0;
    const featureMap = new Map<string, FeatureBreakdownItem>();

    for (const org of orgs) {
      const quotas = FeatureQuotaModel.findByOrgSlug(org.orgSlug);
      for (const quota of quotas) {
        if (quota.status === 'frozen' || quota.status === 'recovered') {
          totalQuotaFrozen += quota.quotaCap;
          totalBillingImpact += quota.billingImpact;

          const existing = featureMap.get(quota.featureKey);
          if (existing) {
            existing.orgCount++;
            existing.totalQuota += quota.quotaCap;
            existing.totalUsage += quota.usageNow;
            existing.billingImpact += quota.billingImpact;
          } else {
            featureMap.set(quota.featureKey, {
              featureKey: quota.featureKey,
              orgCount: 1,
              totalQuota: quota.quotaCap,
              totalUsage: quota.usageNow,
              billingImpact: quota.billingImpact
            });
          }
        }
      }
    }

    return {
      totalOrgs: orgs.length,
      totalQuotaFrozen,
      totalBillingImpact,
      highPotentialCount,
      mediumPotentialCount,
      lowPotentialCount,
      featureBreakdown: Array.from(featureMap.values())
    };
  }
}
