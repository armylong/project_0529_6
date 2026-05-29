import { RecoveryAuditModel } from '../models/RecoveryAudit';
import { AuditTimelineItem } from '../types';

export class AuditService {
  static getTimeline(options?: {
    batchNo?: string;
    orgSlug?: string;
    startDate?: string;
    endDate?: string;
  }): AuditTimelineItem[] {
    return RecoveryAuditModel.getTimeline(options);
  }

  static getBatchAudits(batchNo: string) {
    return RecoveryAuditModel.findByBatchNo(batchNo);
  }

  static getOrgAudits(orgSlug: string) {
    return RecoveryAuditModel.findByOrgSlug(orgSlug);
  }

  static getRecentActions(limit: number = 20) {
    return RecoveryAuditModel.getRecentActions(limit);
  }

  static getAuditStats(options?: {
    batchNo?: string;
    orgSlug?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const timeline = this.getTimeline(options);

    const actionCounts = {
      freeze: 0,
      recover: 0,
      extend: 0
    };

    let totalQuotaChange = 0;

    for (const item of timeline) {
      if (item.actionType === 'freeze') {
        actionCounts.freeze++;
        totalQuotaChange += item.beforeQuota - item.afterQuota;
      } else if (item.actionType === 'recover') {
        actionCounts.recover++;
      } else if (item.actionType === 'extend') {
        actionCounts.extend++;
      }
    }

    return {
      totalActions: timeline.length,
      actionCounts,
      totalQuotaChange,
      timeline
    };
  }
}
