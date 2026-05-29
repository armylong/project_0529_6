import { getDatabase } from '../database/connection';
import { TrialOrg, PaginatedResponse } from '../types';

export class TrialOrgModel {
  static findAll(options?: {
    status?: string;
    csmName?: string;
    potential?: string;
    page?: number;
    pageSize?: number;
  }): PaginatedResponse<TrialOrg> {
    const db = getDatabase();
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 20;
    const offset = (page - 1) * pageSize;

    let whereClause = '1=1';
    const params: any[] = [];

    if (options?.status) {
      whereClause += ' AND status = ?';
      params.push(options.status);
    }
    if (options?.csmName) {
      whereClause += ' AND csm_name = ?';
      params.push(options.csmName);
    }
    if (options?.potential) {
      whereClause += ' AND contract_potential = ?';
      params.push(options.potential);
    }

    const countRow = db.prepare(`SELECT COUNT(*) as count FROM trial_orgs WHERE ${whereClause}`).get(...params) as { count: number };
    const total = countRow.count;

    const rows = db.prepare(`
      SELECT * FROM trial_orgs 
      WHERE ${whereClause}
      ORDER BY trial_end_date ASC
      LIMIT ? OFFSET ?
    `).all(...params, pageSize, offset) as any[];

    return {
      items: rows.map(this.mapRowToTrialOrg),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    };
  }

  static findByOrgSlug(orgSlug: string): TrialOrg | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM trial_orgs WHERE org_slug = ?').get(orgSlug) as any;
    return row ? this.mapRowToTrialOrg(row) : null;
  }

  static findById(id: number): TrialOrg | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM trial_orgs WHERE id = ?').get(id) as any;
    return row ? this.mapRowToTrialOrg(row) : null;
  }

  static create(data: Omit<TrialOrg, 'id' | 'createdAt' | 'updatedAt'>): TrialOrg {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO trial_orgs (org_slug, legal_name, trial_plan_code, contract_potential, csm_name, trial_start_date, trial_end_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.orgSlug,
      data.legalName,
      data.trialPlanCode,
      data.contractPotential,
      data.csmName,
      data.trialStartDate,
      data.trialEndDate,
      data.status
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  static update(orgSlug: string, data: Partial<TrialOrg>): TrialOrg | null {
    const db = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.legalName !== undefined) {
      fields.push('legal_name = ?');
      values.push(data.legalName);
    }
    if (data.trialPlanCode !== undefined) {
      fields.push('trial_plan_code = ?');
      values.push(data.trialPlanCode);
    }
    if (data.contractPotential !== undefined) {
      fields.push('contract_potential = ?');
      values.push(data.contractPotential);
    }
    if (data.csmName !== undefined) {
      fields.push('csm_name = ?');
      values.push(data.csmName);
    }
    if (data.trialStartDate !== undefined) {
      fields.push('trial_start_date = ?');
      values.push(data.trialStartDate);
    }
    if (data.trialEndDate !== undefined) {
      fields.push('trial_end_date = ?');
      values.push(data.trialEndDate);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) {
      return this.findByOrgSlug(orgSlug);
    }

    fields.push('updated_at = datetime("now")');
    values.push(orgSlug);

    db.prepare(`UPDATE trial_orgs SET ${fields.join(', ')} WHERE org_slug = ?`).run(...values);

    return this.findByOrgSlug(orgSlug);
  }

  static delete(orgSlug: string): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM trial_orgs WHERE org_slug = ?').run(orgSlug);
    return result.changes > 0;
  }

  static findByDateRange(startDate: string, endDate: string): TrialOrg[] {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT * FROM trial_orgs 
      WHERE trial_end_date >= ? AND trial_end_date <= ?
      ORDER BY trial_end_date ASC
    `).all(startDate, endDate) as any[];

    return rows.map(this.mapRowToTrialOrg);
  }

  static getExpiringSoon(days: number): TrialOrg[] {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT * FROM trial_orgs 
      WHERE date(trial_end_date) <= date('now', '+' || ? || ' days')
        AND date(trial_end_date) >= date('now')
        AND status = 'active'
      ORDER BY trial_end_date ASC
    `).all(days) as any[];

    return rows.map(this.mapRowToTrialOrg);
  }

  private static mapRowToTrialOrg(row: any): TrialOrg {
    return {
      id: row.id,
      orgSlug: row.org_slug,
      legalName: row.legal_name,
      trialPlanCode: row.trial_plan_code,
      contractPotential: row.contract_potential,
      csmName: row.csm_name,
      trialStartDate: row.trial_start_date,
      trialEndDate: row.trial_end_date,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
