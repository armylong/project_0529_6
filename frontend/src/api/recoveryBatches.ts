import apiClient from './client';
import { RecoveryBatch, BatchSummary, BatchDetail } from '../types';

export const recoveryBatchApi = {
  list: (params?: {
    state?: string;
    plannedDate?: string;
  }): Promise<RecoveryBatch[]> => {
    return apiClient.get('/recovery-batches', { params });
  },

  get: (batchNo: string): Promise<BatchDetail> => {
    return apiClient.get(`/recovery-batches/${batchNo}`);
  },

  create: (data: {
    plannedDate: string;
    includedOrgSlugs: string[];
    createdBy: string;
    operatorMemo?: string;
  }): Promise<RecoveryBatch> => {
    return apiClient.post('/recovery-batches', data);
  },

  update: (batchNo: string, data: Partial<RecoveryBatch>): Promise<RecoveryBatch> => {
    return apiClient.put(`/recovery-batches/${batchNo}`, data);
  },

  addOrg: (batchNo: string, orgSlug: string): Promise<RecoveryBatch> => {
    return apiClient.post(`/recovery-batches/${batchNo}/add-org`, { orgSlug });
  },

  removeOrg: (batchNo: string, orgSlug: string): Promise<RecoveryBatch> => {
    return apiClient.delete(`/recovery-batches/${batchNo}/orgs/${orgSlug}`);
  },

  execute: (batchNo: string, operator: string): Promise<RecoveryBatch> => {
    return apiClient.post(`/recovery-batches/${batchNo}/execute`, { operator });
  },

  cancel: (batchNo: string): Promise<RecoveryBatch> => {
    return apiClient.post(`/recovery-batches/${batchNo}/cancel`);
  },

  getSummary: (batchNo: string): Promise<BatchSummary> => {
    return apiClient.get(`/recovery-batches/${batchNo}/summary`);
  },

  recalculate: (batchNo: string): Promise<BatchSummary> => {
    return apiClient.post(`/recovery-batches/${batchNo}/recalculate`);
  },

  delete: (batchNo: string): Promise<void> => {
    return apiClient.delete(`/recovery-batches/${batchNo}`);
  }
};
