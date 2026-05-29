import { getDatabase } from './connection';
import { TrialOrg, FeatureQuota, RecoveryBatch, HoldRequest, RecoveryAudit } from '../types';

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function seedDatabase(): void {
  const db = getDatabase();

  const existingOrgs = db.prepare('SELECT COUNT(*) as count FROM trial_orgs').get() as { count: number };
  if (existingOrgs.count > 0) {
    console.log('Database already seeded');
    return;
  }

  const planCodes = ['trial_basic', 'trial_pro', 'trial_enterprise'];
  const potentials: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'low'];
  const csmNames = ['张三', '李四', '王五', '赵六', '钱七'];
  const features = [
    { key: 'api_calls', unit: '次/月', billingRate: 0.01 },
    { key: 'storage', unit: 'GB', billingRate: 0.5 },
    { key: 'users', unit: '人', billingRate: 10 },
    { key: 'projects', unit: '个', billingRate: 5 },
    { key: 'reports', unit: '份', billingRate: 2 }
  ];

  const orgSlugs: string[] = [];
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 60);

  for (let i = 1; i <= 50; i++) {
    const orgSlug = `org_${String(i).padStart(3, '0')}`;
    orgSlugs.push(orgSlug);

    const trialStart = randomDate(startDate, today);
    const trialEnd = new Date(trialStart);
    trialEnd.setDate(trialEnd.getDate() + 30);

    const potential = randomElement(potentials);
    const status = trialEnd < today ? 'expired' : 'active';

    db.prepare(`
      INSERT INTO trial_orgs (org_slug, legal_name, trial_plan_code, contract_potential, csm_name, trial_start_date, trial_end_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orgSlug,
      `测试公司${i}号`,
      randomElement(planCodes),
      potential,
      randomElement(csmNames),
      trialStart,
      trialEnd.toISOString().split('T')[0],
      status
    );

    const numFeatures = Math.floor(Math.random() * 3) + 2;
    const selectedFeatures = features.sort(() => Math.random() - 0.5).slice(0, numFeatures);

    for (const feature of selectedFeatures) {
      const quotaCap = Math.floor(Math.random() * 1000) + 100;
      const usageNow = Math.floor(Math.random() * quotaCap * 0.8);
      const billingImpact = usageNow * feature.billingRate;

      db.prepare(`
        INSERT INTO feature_quotas (org_slug, feature_key, quota_cap, usage_now, unit_name, billing_impact, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        orgSlug,
        feature.key,
        quotaCap,
        usageNow,
        feature.unit,
        billingImpact,
        status === 'expired' ? 'frozen' : 'active'
      );
    }
  }

  const batchDates: string[] = [];
  for (let i = 0; i < 5; i++) {
    const batchDate = new Date(today);
    batchDate.setDate(batchDate.getDate() + i * 7);
    batchDates.push(batchDate.toISOString().split('T')[0]);
  }

  for (let i = 1; i <= 5; i++) {
    const batchNo = `BATCH-2024-${String(i).padStart(3, '0')}`;
    const numOrgs = Math.floor(Math.random() * 10) + 5;
    const selectedOrgs = orgSlugs.sort(() => Math.random() - 0.5).slice(0, numOrgs);

    db.prepare(`
      INSERT INTO recovery_batches (batch_no, planned_date, included_org_slugs, batch_state, operator_memo, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      batchNo,
      batchDates[i - 1],
      JSON.stringify(selectedOrgs),
      i === 1 ? 'completed' : (i === 2 ? 'processing' : 'pending'),
      `批次${i}备注信息`,
      randomElement(csmNames)
    );
  }

  const holdReasons = ['客户正在评估续约', '等待财务审批', '技术对接中', '合同谈判中'];
  for (let i = 0; i < 10; i++) {
    const orgSlug = randomElement(orgSlugs);
    const feature = randomElement(features);
    const holdUntil = new Date(today);
    holdUntil.setDate(holdUntil.getDate() + Math.floor(Math.random() * 30) + 7);

    db.prepare(`
      INSERT INTO hold_requests (org_slug, feature_key, hold_until, hold_reason, requested_by, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      orgSlug,
      feature.key,
      holdUntil.toISOString().split('T')[0],
      randomElement(holdReasons),
      randomElement(csmNames),
      i < 3 ? 'approved' : (i < 6 ? 'rejected' : 'pending')
    );
  }

  const completedBatch = db.prepare("SELECT * FROM recovery_batches WHERE batch_state = 'completed'").get() as RecoveryBatch;
  if (completedBatch) {
    const orgs = JSON.parse(completedBatch.includedOrgSlugs) as string[];
    for (const orgSlug of orgs.slice(0, 5)) {
      const quotas = db.prepare('SELECT * FROM feature_quotas WHERE org_slug = ?').all(orgSlug) as FeatureQuota[];
      for (const quota of quotas) {
        db.prepare(`
          INSERT INTO recovery_audits (batch_no, org_slug, feature_key, before_quota, after_quota, action_type, action_at, operator, memo)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          completedBatch.batchNo,
          orgSlug,
          quota.featureKey,
          quota.quotaCap,
          0,
          'freeze',
          completedBatch.plannedDate + 'T10:00:00Z',
          '系统管理员',
          '试用期到期自动冻结'
        );
      }
    }
  }

  console.log('Database seeded successfully');
}
