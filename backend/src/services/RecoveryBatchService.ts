import { RecoveryBatchModel } from '../models/RecoveryBatch';
import { TrialOrgModel } from '../models/TrialOrg';
import { FeatureQuotaModel } from '../models/FeatureQuota';
import { RecoveryAuditModel } from '../models/RecoveryAudit';
import { HoldRequestModel } from '../models/HoldRequest';
import { RecoveryBatch, BatchSummary } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class RecoveryBatchService {
  static getAllBatches(options?: { state?: string; plannedDate?: string }) {
    return RecoveryBatchModel.findAll(options);
  }

  static getBatchDetail(batchNo: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) return null;

    const orgSlugs = JSON.parse(batch.includedOrgSlugs) as string[];
    const orgs = orgSlugs
      .map(slug => {
        const org = TrialOrgModel.findByOrgSlug(slug);
        if (!org) return null;
        const quotas = FeatureQuotaModel.findByOrgSlug(slug);
        const totalBillingImpact = FeatureQuotaModel.getTotalBillingImpact(slug);
        return { ...org, quotas, totalBillingImpact };
      })
      .filter(o => o !== null);

    const summary = RecoveryBatchModel.getBatchSummary(batchNo);
    const audits = RecoveryAuditModel.findByBatchNo(batchNo);

    return {
      batch,
      orgs,
      summary,
      audits
    };
  }

  static createBatch(data: {
    plannedDate: string;
    includedOrgSlugs: string[];
    createdBy: string;
    operatorMemo?: string;
  }) {
    const batchNo = `BATCH-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    return RecoveryBatchModel.create({
      batchNo,
      ...data
    });
  }

  static updateBatch(batchNo: string, data: Partial<RecoveryBatch>) {
    return RecoveryBatchModel.update(batchNo, data);
  }

  static addOrgToBatch(batchNo: string, orgSlug: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.batchState !== 'draft' && batch.batchState !== 'pending') {
      throw new Error('Cannot modify batch in current state');
    }

    const org = TrialOrgModel.findByOrgSlug(orgSlug);
    if (!org) {
      throw new Error('Organization not found');
    }

    return RecoveryBatchModel.addOrgToBatch(batchNo, orgSlug);
  }

  static removeOrgFromBatch(batchNo: string, orgSlug: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.batchState !== 'draft' && batch.batchState !== 'pending') {
      throw new Error('Cannot modify batch in current state');
    }

    return RecoveryBatchModel.removeOrgFromBatch(batchNo, orgSlug);
  }

  static executeBatch(batchNo: string, operator: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.batchState !== 'pending') {
      throw new Error('Batch must be in pending state to execute');
    }

    RecoveryBatchModel.update(batchNo, { batchState: 'processing' });

    const orgSlugs = JSON.parse(batch.includedOrgSlugs) as string[];
    const actionAt = new Date().toISOString();

    for (const orgSlug of orgSlugs) {
      const quotas = FeatureQuotaModel.findByOrgSlug(orgSlug);
      for (const quota of quotas) {
        if (quota.status === 'active') {
          const beforeQuota = quota.quotaCap;
          FeatureQuotaModel.freeze(orgSlug, quota.featureKey);

          RecoveryAuditModel.create({
            batchNo,
            orgSlug,
            featureKey: quota.featureKey,
            beforeQuota,
            afterQuota: 0,
            actionType: 'freeze',
            actionAt,
            operator,
            memo: 'Batch execution - quota frozen'
          });
        }
      }

      TrialOrgModel.update(orgSlug, { status: 'recovered' });
    }

    RecoveryBatchModel.update(batchNo, { batchState: 'completed' });

    return RecoveryBatchModel.findByBatchNo(batchNo);
  }

  static cancelBatch(batchNo: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.batchState === 'completed') {
      throw new Error('Cannot cancel completed batch');
    }

    return RecoveryBatchModel.update(batchNo, { batchState: 'cancelled' });
  }

  static getBatchSummary(batchNo: string): BatchSummary | null {
    return RecoveryBatchModel.getBatchSummary(batchNo);
  }

  static recalculateBatchStats(batchNo: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) return null;

    const orgSlugs = JSON.parse(batch.includedOrgSlugs) as string[];
    
    const pendingHolds = HoldRequestModel.findAll({ status: 'pending' });
    const approvedHolds = HoldRequestModel.findAll({ status: 'approved' });

    let pendingCount = 0;
    let completedCount = 0;

    for (const orgSlug of orgSlugs) {
      const orgPendingHolds = pendingHolds.filter(h => h.orgSlug === orgSlug);
      const orgApprovedHolds = approvedHolds.filter(h => h.orgSlug === orgSlug);

      if (orgApprovedHolds.length > 0) {
        pendingCount++;
      } else if (orgPendingHolds.length > 0) {
        pendingCount++;
      } else {
        completedCount++;
      }
    }

    return RecoveryBatchModel.getBatchSummary(batchNo);
  }

  static deleteBatch(batchNo: string) {
    const batch = RecoveryBatchModel.findByBatchNo(batchNo);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.batchState !== 'draft' && batch.batchState !== 'cancelled') {
      throw new Error('Can only delete draft or cancelled batches');
    }

    return RecoveryBatchModel.delete(batchNo);
  }
}
