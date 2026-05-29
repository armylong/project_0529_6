import apiClient from './client';
import { HoldRequest } from '../types';

export const holdRequestApi = {
  list: (params?: {
    status?: string;
    orgSlug?: string;
  }): Promise<HoldRequest[]> => {
    return apiClient.get('/hold-requests', { params });
  },

  get: (id: number): Promise<{ request: HoldRequest; org: any; quota: any }> => {
    return apiClient.get(`/hold-requests/${id}`);
  },

  create: (data: {
    orgSlug: string;
    featureKey: string;
    holdUntil: string;
    holdReason: string;
    requestedBy: string;
  }): Promise<HoldRequest> => {
    return apiClient.post('/hold-requests', data);
  },

  approve: (id: number, reviewedBy: string): Promise<HoldRequest> => {
    return apiClient.post(`/hold-requests/${id}/approve`, { reviewedBy });
  },

  reject: (id: number, reviewedBy: string): Promise<HoldRequest> => {
    return apiClient.post(`/hold-requests/${id}/reject`, { reviewedBy });
  },

  getByOrg: (orgSlug: string): Promise<HoldRequest[]> => {
    return apiClient.get(`/hold-requests/org/${orgSlug}`);
  },

  delete: (id: number): Promise<void> => {
    return apiClient.delete(`/hold-requests/${id}`);
  }
};
