import { HoldRequestModel } from '../models/HoldRequest';
import { TrialOrgModel } from '../models/TrialOrg';
import { FeatureQuotaModel } from '../models/FeatureQuota';
import { RecoveryAuditModel } from '../models/RecoveryAudit';
import { RecoveryBatchModel } from '../models/RecoveryBatch';
import { HoldRequest } from '../types';

export class HoldRequestService {
  static getAllRequests(options?: { status?: string; orgSlug?: string }) {
    return HoldRequestModel.findAll(options);
  }

  static getRequestDetail(id: number) {
    const request = HoldRequestModel.findById(id);
    if (!request) return null;

    const org = TrialOrgModel.findByOrgSlug(request.orgSlug);
    const quota = FeatureQuotaModel.findByOrgAndFeature(request.orgSlug, request.featureKey);

    return {
      request,
      org,
      quota
    };
  }

  static createRequest(data: Omit<HoldRequest, 'id' | 'createdAt' | 'updatedAt' | 'reviewedBy' | 'reviewedAt' | 'status'>) {
    const org = TrialOrgModel.findByOrgSlug(data.orgSlug);
    if (!org) {
      throw new Error('Organization not found');
    }

    const existingPending = HoldRequestModel.getPendingByOrg(data.orgSlug);
    const duplicateFeature = existingPending.find(h => h.featureKey === data.featureKey);
    if (duplicateFeature) {
      throw new Error('Pending hold request already exists for this feature');
    }

    return HoldRequestModel.create(data);
  }

  static approveRequest(id: number, reviewedBy: string) {
    const request = HoldRequestModel.findById(id);
    if (!request) {
      throw new Error('Request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Request is not in pending state');
    }

    const approved = HoldRequestModel.approve(id, reviewedBy);

    if (request.featureKey) {
      const quota = FeatureQuotaModel.findByOrgAndFeature(request.orgSlug, request.featureKey);
      if (quota) {
        FeatureQuotaModel.update(quota.id, { status: 'active' });
      }
    }

    TrialOrgModel.update(request.orgSlug, { status: 'extended' });

    return approved;
  }

  static rejectRequest(id: number, reviewedBy: string) {
    const request = HoldRequestModel.findById(id);
    if (!request) {
      throw new Error('Request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Request is not in pending state');
    }

    return HoldRequestModel.reject(id, reviewedBy);
  }

  static getRequestsByOrg(orgSlug: string) {
    return HoldRequestModel.findAll({ orgSlug });
  }

  static deleteRequest(id: number) {
    const request = HoldRequestModel.findById(id);
    if (!request) {
      throw new Error('Request not found');
    }

    if (request.status === 'approved') {
      throw new Error('Cannot delete approved request');
    }

    return HoldRequestModel.delete(id);
  }

  static recalculateBatchAfterHoldApproval(orgSlug: string) {
    const batches = RecoveryBatchModel.findAll({ state: 'pending' });
    
    for (const batch of batches) {
      const orgSlugs = JSON.parse(batch.includedOrgSlugs) as string[];
      if (orgSlugs.includes(orgSlug)) {
        RecoveryBatchModel.removeOrgFromBatch(batch.batchNo, orgSlug);
      }
    }

    return { message: 'Batch statistics recalculated' };
  }
}
