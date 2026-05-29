import { getDatabase } from '../database/connection';
import { RecoveryBatch, BatchSummary } from '../types';

export class RecoveryBatchModel {
  static findAll(options?: {
    state?: string;
    plannedDate?: string;
  }): RecoveryBatch[] {
    const db = getDatabase();
    let whereClause = '1=1';
    const params: any[] = [];

    if (options?.state) {
      whereClause += ' AND batch_state = ?';
      params.push(options.state);
    }
    if (options?.plannedDate) {
      whereClause += ' AND planned_date = ?';
      params.push(options.plannedDate);
    }

    const rows = db.prepare(`
      SELECT * FROM recovery_batches 
      WHERE ${whereClause}
      ORDER BY planned_date DESC
    `).all(...params) as any[];

    return rows.map(this.mapRowToRecoveryBatch);
  }

  static findByBatchNo(batchNo: string): RecoveryBatch | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM recovery_batches WHERE batch_no = ?').get(batchNo) as any;
    return row ? this.mapRowToRecoveryBatch(row) : null;
  }

  static findById(id: number): RecoveryBatch | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM recovery_batches WHERE id = ?').get(id) as any;
    return row ? this.mapRowToRecoveryBatch(row) : null;
  }

  static create(data: {
    batchNo: string;
    plannedDate: string;
    includedOrgSlugs: string[];
    createdBy: string;
    operatorMemo?: string;
  }): RecoveryBatch {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO recovery_batches (batch_no, planned_date, included_org_slugs, batch_state, operator_memo, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      data.batchNo,
      data.plannedDate,
      JSON.stringify(data.includedOrgSlugs),
      'draft',
      data.operatorMemo || '',
      data.createdBy
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  static update(batchNo: string, data: Partial<RecoveryBatch>): RecoveryBatch | null {
    const db = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.plannedDate !== undefined) {
      fields.push('planned_date = ?');
      values.push(data.plannedDate);
    }
    if (data.includedOrgSlugs !== undefined) {
      fields.push('included_org_slugs = ?');
      values.push(data.includedOrgSlugs);
    }
    if (data.batchState !== undefined) {
      fields.push('batch_state = ?');
      values.push(data.batchState);
    }
    if (data.operatorMemo !== undefined) {
      fields.push('operator_memo = ?');
      values.push(data.operatorMemo);
    }

    if (fields.length === 0) {
      return this.findByBatchNo(batchNo);
    }

    fields.push('updated_at = datetime("now")');
    values.push(batchNo);

    db.prepare(`UPDATE recovery_batches SET ${fields.join(', ')} WHERE batch_no = ?`).run(...values);

    return this.findByBatchNo(batchNo);
  }

  static addOrgToBatch(batchNo: string, orgSlug: string): RecoveryBatch | null {
    const batch = this.findByBatchNo(batchNo);
    if (!batch) return null;

    const orgs = JSON.parse(batch.includedOrgSlugs) as string[];
    if (!orgs.includes(orgSlug)) {
      orgs.push(orgSlug);
      return this.update(batchNo, { includedOrgSlugs: JSON.stringify(orgs) });
    }

    return batch;
  }

  static removeOrgFromBatch(batchNo: string, orgSlug: string): RecoveryBatch | null {
    const batch = this.findByBatchNo(batchNo);
    if (!batch) return null;

    const orgs = JSON.parse(batch.includedOrgSlugs) as string[];
    const filteredOrgs = orgs.filter(o => o !== orgSlug);
    return this.update(batchNo, { includedOrgSlugs: JSON.stringify(filteredOrgs) });
  }

  static getBatchSummary(batchNo: string): BatchSummary | null {
    const batch = this.findByBatchNo(batchNo);
    if (!batch) return null;

    const db = getDatabase();
    const orgSlugs = JSON.parse(batch.includedOrgSlugs) as string[];
    
    const orgs = db.prepare(`
      SELECT * FROM trial_orgs WHERE org_slug IN (${orgSlugs.map(() => '?').join(',')})
    `).all(...orgSlugs) as any[];

    const highPotentialCount = orgs.filter(o => o.contract_potential === 'high').length;
    
    const quotas = db.prepare(`
      SELECT SUM(billing_impact) as total FROM feature_quotas 
      WHERE org_slug IN (${orgSlugs.map(() => '?').join(',')})
    `).get(...orgSlugs) as { total: number | null };

    return {
      batchNo: batch.batchNo,
      plannedDate: batch.plannedDate,
      totalOrgs: orgSlugs.length,
      pendingActions: batch.batchState === 'pending' ? orgSlugs.length : 0,
      completedActions: batch.batchState === 'completed' ? orgSlugs.length : 0,
      highPotentialCount,
      totalBillingImpact: quotas.total || 0
    };
  }

  static delete(batchNo: string): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM recovery_batches WHERE batch_no = ?').run(batchNo);
    return result.changes > 0;
  }

  private static mapRowToRecoveryBatch(row: any): RecoveryBatch {
    return {
      id: row.id,
      batchNo: row.batch_no,
      plannedDate: row.planned_date,
      includedOrgSlugs: row.included_org_slugs,
      batchState: row.batch_state,
      operatorMemo: row.operator_memo,
      createdBy: row.created_by,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
