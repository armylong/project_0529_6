import { FeatureQuotaModel } from '../models/FeatureQuota';
import { TrialOrgModel } from '../models/TrialOrg';
import { ImpactStats, FeatureBreakdownItem } from '../types';

export class StatsService {
  static getOverallStats(): ImpactStats {
    const allOrgs = TrialOrgModel.findAll({ pageSize: 1000 });
    const allQuotas = FeatureQuotaModel.findAll();

    const highPotentialCount = allOrgs.items.filter(o => o.contractPotential === 'high').length;
    const mediumPotentialCount = allOrgs.items.filter(o => o.contractPotential === 'medium').length;
    const lowPotentialCount = allOrgs.items.filter(o => o.contractPotential === 'low').length;

    let totalQuotaFrozen = 0;
    let totalBillingImpact = 0;
    const featureMap = new Map<string, FeatureBreakdownItem>();

    for (const quota of allQuotas) {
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

    return {
      totalOrgs: allOrgs.total,
      totalQuotaFrozen,
      totalBillingImpact,
      highPotentialCount,
      mediumPotentialCount,
      lowPotentialCount,
      featureBreakdown: Array.from(featureMap.values())
    };
  }

  static getQuotaStats() {
    const allQuotas = FeatureQuotaModel.findAll();

    const activeQuotas = allQuotas.filter(q => q.status === 'active');
    const frozenQuotas = allQuotas.filter(q => q.status === 'frozen');
    const recoveredQuotas = allQuotas.filter(q => q.status === 'recovered');

    const totalActiveBilling = activeQuotas.reduce((sum, q) => sum + q.billingImpact, 0);
    const totalFrozenBilling = frozenQuotas.reduce((sum, q) => sum + q.billingImpact, 0);

    return {
      active: {
        count: activeQuotas.length,
        totalBilling: totalActiveBilling
      },
      frozen: {
        count: frozenQuotas.length,
        totalBilling: totalFrozenBilling
      },
      recovered: {
        count: recoveredQuotas.length
      }
    };
  }

  static getOrgStatsByPotential() {
    const allOrgs = TrialOrgModel.findAll({ pageSize: 1000 });

    const stats = {
      high: { count: 0, totalBilling: 0 },
      medium: { count: 0, totalBilling: 0 },
      low: { count: 0, totalBilling: 0 }
    };

    for (const org of allOrgs.items) {
      const billing = FeatureQuotaModel.getTotalBillingImpact(org.orgSlug);
      
      if (org.contractPotential === 'high') {
        stats.high.count++;
        stats.high.totalBilling += billing;
      } else if (org.contractPotential === 'medium') {
        stats.medium.count++;
        stats.medium.totalBilling += billing;
      } else {
        stats.low.count++;
        stats.low.totalBilling += billing;
      }
    }

    return stats;
  }
}
