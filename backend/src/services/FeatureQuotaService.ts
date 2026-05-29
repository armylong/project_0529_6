import { FeatureQuotaModel } from '../models/FeatureQuota';
import { FeatureQuota } from '../types';

export class FeatureQuotaService {
  static getQuotasByOrg(orgSlug: string): FeatureQuota[] {
    return FeatureQuotaModel.findByOrgSlug(orgSlug);
  }

  static getQuota(orgSlug: string, featureKey: string): FeatureQuota | null {
    return FeatureQuotaModel.findByOrgAndFeature(orgSlug, featureKey);
  }

  static freezeQuota(orgSlug: string, featureKey: string): FeatureQuota | null {
    return FeatureQuotaModel.freeze(orgSlug, featureKey);
  }

  static recoverQuota(orgSlug: string, featureKey: string): FeatureQuota | null {
    return FeatureQuotaModel.recover(orgSlug, featureKey);
  }

  static getTotalBillingImpact(orgSlug: string): number {
    return FeatureQuotaModel.getTotalBillingImpact(orgSlug);
  }

  static getActiveQuotas(): FeatureQuota[] {
    return FeatureQuotaModel.findByStatus('active');
  }

  static getFrozenQuotas(): FeatureQuota[] {
    return FeatureQuotaModel.findByStatus('frozen');
  }
}
