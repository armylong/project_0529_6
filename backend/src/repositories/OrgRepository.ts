import { TrialOrgModel } from '../models/TrialOrg';
import { getDatabase } from '../database/connection';

export class OrgRepository {
  static findByStatus(status: string) {
    return TrialOrgModel.findAll({ status });
  }

  static findByPotential(potential: string) {
    return TrialOrgModel.findAll({ potential });
  }

  static findByCsm(csmName: string) {
    return TrialOrgModel.findAll({ csmName });
  }

  static getActiveCount(): number {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as count FROM trial_orgs WHERE status = 'active'").get() as { count: number };
    return row.count;
  }

  static getExpiredCount(): number {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as count FROM trial_orgs WHERE status = 'expired'").get() as { count: number };
    return row.count;
  }

  static getHighPotentialCount(): number {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as count FROM trial_orgs WHERE contract_potential = 'high'").get() as { count: number };
    return row.count;
  }
}
