import { getDatabase } from '../database/connection';
import { FeatureQuota } from '../types';

export class FeatureQuotaModel {
  static findByOrgSlug(orgSlug: string): FeatureQuota[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM feature_quotas WHERE org_slug = ?').all(orgSlug) as any[];
    return rows.map(this.mapRowToFeatureQuota);
  }

  static findByOrgAndFeature(orgSlug: string, featureKey: string): FeatureQuota | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM feature_quotas WHERE org_slug = ? AND feature_key = ?').get(orgSlug, featureKey) as any;
    return row ? this.mapRowToFeatureQuota(row) : null;
  }

  static findById(id: number): FeatureQuota | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM feature_quotas WHERE id = ?').get(id) as any;
    return row ? this.mapRowToFeatureQuota(row) : null;
  }

  static create(data: Omit<FeatureQuota, 'id' | 'createdAt' | 'updatedAt'>): FeatureQuota {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO feature_quotas (org_slug, feature_key, quota_cap, usage_now, unit_name, billing_impact, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.orgSlug,
      data.featureKey,
      data.quotaCap,
      data.usageNow,
      data.unitName,
      data.billingImpact,
      data.status
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  static update(id: number, data: Partial<FeatureQuota>): FeatureQuota | null {
    const db = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.quotaCap !== undefined) {
      fields.push('quota_cap = ?');
      values.push(data.quotaCap);
    }
    if (data.usageNow !== undefined) {
      fields.push('usage_now = ?');
      values.push(data.usageNow);
    }
    if (data.unitName !== undefined) {
      fields.push('unit_name = ?');
      values.push(data.unitName);
    }
    if (data.billingImpact !== undefined) {
      fields.push('billing_impact = ?');
      values.push(data.billingImpact);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push('updated_at = datetime("now")');
    values.push(id);

    db.prepare(`UPDATE feature_quotas SET ${fields.join(', ')} WHERE id = ?`).run(...values);

    return this.findById(id);
  }

  static freeze(orgSlug: string, featureKey: string): FeatureQuota | null {
    const quota = this.findByOrgAndFeature(orgSlug, featureKey);
    if (!quota) return null;

    return this.update(quota.id, { status: 'frozen' });
  }

  static recover(orgSlug: string, featureKey: string): FeatureQuota | null {
    const quota = this.findByOrgAndFeature(orgSlug, featureKey);
    if (!quota) return null;

    return this.update(quota.id, { status: 'recovered', quotaCap: 0, usageNow: 0 });
  }

  static findAll(): FeatureQuota[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM feature_quotas').all() as any[];
    return rows.map(this.mapRowToFeatureQuota);
  }

  static findByStatus(status: string): FeatureQuota[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM feature_quotas WHERE status = ?').all(status) as any[];
    return rows.map(this.mapRowToFeatureQuota);
  }

  static getTotalBillingImpact(orgSlug: string): number {
    const db = getDatabase();
    const row = db.prepare('SELECT SUM(billing_impact) as total FROM feature_quotas WHERE org_slug = ?').get(orgSlug) as { total: number | null };
    return row.total || 0;
  }

  private static mapRowToFeatureQuota(row: any): FeatureQuota {
    return {
      id: row.id,
      orgSlug: row.org_slug,
      featureKey: row.feature_key,
      quotaCap: row.quota_cap,
      usageNow: row.usage_now,
      unitName: row.unit_name,
      billingImpact: row.billing_impact,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
