import apiClient from './client';
import { AuditTimelineItem } from '../types';

export const auditApi = {
  getTimeline: (params?: {
    batchNo?: string;
    orgSlug?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AuditTimelineItem[]> => {
    return apiClient.get('/audits/timeline', { params });
  },

  getRecent: (limit?: number): Promise<AuditTimelineItem[]> => {
    return apiClient.get('/audits/recent', { params: { limit } });
  },

  getStats: (params?: {
    batchNo?: string;
    orgSlug?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<any> => {
    return apiClient.get('/audits/stats', { params });
  },

  getBatchAudits: (batchNo: string): Promise<AuditTimelineItem[]> => {
    return apiClient.get(`/audits/batch/${batchNo}`);
  },

  getOrgAudits: (orgSlug: string): Promise<AuditTimelineItem[]> => {
    return apiClient.get(`/audits/org/${orgSlug}`);
  }
};
