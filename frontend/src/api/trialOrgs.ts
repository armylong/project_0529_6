import apiClient from './client';
import { TrialOrg, PaginatedResponse, CalendarEvent, ImpactStats, OrgDetail } from '../types';

export const trialOrgApi = {
  list: (params?: {
    status?: string;
    csmName?: string;
    potential?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<TrialOrg>> => {
    return apiClient.get('/trial-orgs', { params });
  },

  get: (orgSlug: string): Promise<OrgDetail> => {
    return apiClient.get(`/trial-orgs/${orgSlug}`);
  },

  create: (data: Partial<TrialOrg>): Promise<TrialOrg> => {
    return apiClient.post('/trial-orgs', data);
  },

  update: (orgSlug: string, data: Partial<TrialOrg>): Promise<TrialOrg> => {
    return apiClient.put(`/trial-orgs/${orgSlug}`, data);
  },

  delete: (orgSlug: string): Promise<void> => {
    return apiClient.delete(`/trial-orgs/${orgSlug}`);
  },

  getCalendar: (startDate: string, endDate: string): Promise<CalendarEvent[]> => {
    return apiClient.get('/trial-orgs/calendar', {
      params: { startDate, endDate }
    });
  },

  getImpactStats: (orgSlugs?: string[]): Promise<ImpactStats> => {
    const params = orgSlugs ? { orgSlugs: orgSlugs.join(',') } : {};
    return apiClient.get('/trial-orgs/impact-stats', { params });
  }
};
