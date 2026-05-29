import { getDatabase } from '../database/connection';
import { RecoveryAudit, AuditTimelineItem } from '../types';

export class RecoveryAuditModel {
  static findByBatchNo(batchNo: string): RecoveryAudit[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM recovery_audits WHERE batch_no = ? ORDER BY action_at DESC').all(batchNo) as any[];
    return rows.map(this.mapRowToRecoveryAudit);
  }

  static findByOrgSlug(orgSlug: string): RecoveryAudit[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM recovery_audits WHERE org_slug = ? ORDER BY action_at DESC').all(orgSlug) as any[];
    return rows.map(this.mapRowToRecoveryAudit);
  }

  static findById(id: number): RecoveryAudit | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM recovery_audits WHERE id = ?').get(id) as any;
    return row ? this.mapRowToRecoveryAudit(row) : null;
  }

  static create(data: Omit<RecoveryAudit, 'id' | 'createdAt'>): RecoveryAudit {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO recovery_audits (batch_no, org_slug, feature_key, before_quota, after_quota, action_type, action_at, operator, memo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.batchNo,
      data.orgSlug,
      data.featureKey,
      data.beforeQuota,
      data.afterQuota,
      data.actionType,
      data.actionAt,
      data.operator,
      data.memo
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  static getTimeline(options?: {
    batchNo?: string;
    orgSlug?: string;
    startDate?: string;
    endDate?: string;
  }): AuditTimelineItem[] {
    const db = getDatabase();
    let whereClause = '1=1';
    const params: any[] = [];

    if (options?.batchNo) {
      whereClause += ' AND a.batch_no = ?';
      params.push(options.batchNo);
    }
    if (options?.orgSlug) {
      whereClause += ' AND a.org_slug = ?';
      params.push(options.orgSlug);
    }
    if (options?.startDate) {
      whereClause += ' AND date(a.action_at) >= ?';
      params.push(options.startDate);
    }
    if (options?.endDate) {
      whereClause += ' AND date(a.action_at) <= ?';
      params.push(options.endDate);
    }

    const rows = db.prepare(`
      SELECT a.*, o.legal_name as org_name
      FROM recovery_audits a
      LEFT JOIN trial_orgs o ON a.org_slug = o.org_slug
      WHERE ${whereClause}
      ORDER BY a.action_at DESC
    `).all(...params) as any[];

    return rows.map(row => ({
      id: row.id,
      batchNo: row.batch_no,
      orgSlug: row.org_slug,
      orgName: row.org_name || row.org_slug,
      featureKey: row.feature_key,
      actionType: row.action_type,
      beforeQuota: row.before_quota,
      afterQuota: row.after_quota,
      operator: row.operator,
      actionAt: row.action_at,
      memo: row.memo
    }));
  }

  static getRecentActions(limit: number = 20): AuditTimelineItem[] {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT a.*, o.legal_name as org_name
      FROM recovery_audits a
      LEFT JOIN trial_orgs o ON a.org_slug = o.org_slug
      ORDER BY a.action_at DESC
      LIMIT ?
    `).all(limit) as any[];

    return rows.map(row => ({
      id: row.id,
      batchNo: row.batch_no,
      orgSlug: row.org_slug,
      orgName: row.org_name || row.org_slug,
      featureKey: row.feature_key,
      actionType: row.action_type,
      beforeQuota: row.before_quota,
      afterQuota: row.after_quota,
      operator: row.operator,
      actionAt: row.action_at,
      memo: row.memo
    }));
  }

  static countByBatch(batchNo: string): number {
    const db = getDatabase();
    const row = db.prepare('SELECT COUNT(*) as count FROM recovery_audits WHERE batch_no = ?').get(batchNo) as { count: number };
    return row.count;
  }

  private static mapRowToRecoveryAudit(row: any): RecoveryAudit {
    return {
      id: row.id,
      batchNo: row.batch_no,
      orgSlug: row.org_slug,
      featureKey: row.feature_key,
      beforeQuota: row.before_quota,
      afterQuota: row.after_quota,
      actionType: row.action_type,
      actionAt: row.action_at,
      operator: row.operator,
      memo: row.memo,
      createdAt: row.created_at
    };
  }
}
