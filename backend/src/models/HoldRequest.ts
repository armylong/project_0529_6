import { getDatabase } from '../database/connection';
import { HoldRequest } from '../types';

export class HoldRequestModel {
  static findAll(options?: {
    status?: string;
    orgSlug?: string;
  }): HoldRequest[] {
    const db = getDatabase();
    let whereClause = '1=1';
    const params: any[] = [];

    if (options?.status) {
      whereClause += ' AND status = ?';
      params.push(options.status);
    }
    if (options?.orgSlug) {
      whereClause += ' AND org_slug = ?';
      params.push(options.orgSlug);
    }

    const rows = db.prepare(`
      SELECT * FROM hold_requests 
      WHERE ${whereClause}
      ORDER BY created_at DESC
    `).all(...params) as any[];

    return rows.map(this.mapRowToHoldRequest);
  }

  static findById(id: number): HoldRequest | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM hold_requests WHERE id = ?').get(id) as any;
    return row ? this.mapRowToHoldRequest(row) : null;
  }

  static create(data: Omit<HoldRequest, 'id' | 'createdAt' | 'updatedAt' | 'reviewedBy' | 'reviewedAt'>): HoldRequest {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO hold_requests (org_slug, feature_key, hold_until, hold_reason, requested_by, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      data.orgSlug,
      data.featureKey,
      data.holdUntil,
      data.holdReason,
      data.requestedBy,
      'pending'
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  static approve(id: number, reviewedBy: string): HoldRequest | null {
    const db = getDatabase();
    db.prepare(`
      UPDATE hold_requests 
      SET status = 'approved', reviewed_by = ?, reviewed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(reviewedBy, id);

    return this.findById(id);
  }

  static reject(id: number, reviewedBy: string): HoldRequest | null {
    const db = getDatabase();
    db.prepare(`
      UPDATE hold_requests 
      SET status = 'rejected', reviewed_by = ?, reviewed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(reviewedBy, id);

    return this.findById(id);
  }

  static findByOrgAndFeature(orgSlug: string, featureKey: string): HoldRequest[] {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT * FROM hold_requests 
      WHERE org_slug = ? AND feature_key = ?
      ORDER BY created_at DESC
    `).all(orgSlug, featureKey) as any[];

    return rows.map(this.mapRowToHoldRequest);
  }

  static getPendingByOrg(orgSlug: string): HoldRequest[] {
    return this.findAll({ status: 'pending', orgSlug });
  }

  static getApprovedByOrg(orgSlug: string): HoldRequest[] {
    return this.findAll({ status: 'approved', orgSlug });
  }

  static delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM hold_requests WHERE id = ?').run(id);
    return result.changes > 0;
  }

  private static mapRowToHoldRequest(row: any): HoldRequest {
    return {
      id: row.id,
      orgSlug: row.org_slug,
      featureKey: row.feature_key,
      holdUntil: row.hold_until,
      holdReason: row.hold_reason,
      requestedBy: row.requested_by,
      status: row.status,
      reviewedBy: row.reviewed_by,
      reviewedAt: row.reviewed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
