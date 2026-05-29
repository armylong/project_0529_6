import { FeatureQuotaModel } from '../models/FeatureQuota';
import { getDatabase } from '../database/connection';

export class QuotaRepository {
  static findByOrg(orgSlug: string) {
    return FeatureQuotaModel.findByOrgSlug(orgSlug);
  }

  static findByStatus(status: string) {
    return FeatureQuotaModel.findByStatus(status);
  }

  static getActiveQuotasCount(): number {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as count FROM feature_quotas WHERE status = 'active'").get() as { count: number };
    return row.count;
  }

  static getFrozenQuotasCount(): number {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as count FROM feature_quotas WHERE status = 'frozen'").get() as { count: number };
    return row.count;
  }

  static getTotalBillingByFeature(featureKey: string): number {
    const db = getDatabase();
    const row = db.prepare('SELECT SUM(billing_impact) as total FROM feature_quotas WHERE feature_key = ?').get(featureKey) as { total: number | null };
    return row.total || 0;
  }
}
