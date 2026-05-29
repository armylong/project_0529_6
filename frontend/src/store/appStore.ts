import { create } from 'zustand';
import { TrialOrg, RecoveryBatch, HoldRequest, CalendarEvent, ImpactStats } from '../types';
import { trialOrgApi, recoveryBatchApi, holdRequestApi } from '../api';

interface AppState {
  trialOrgs: TrialOrg[];
  currentOrg: TrialOrg | null;
  batches: RecoveryBatch[];
  currentBatch: RecoveryBatch | null;
  holdRequests: HoldRequest[];
  calendarEvents: CalendarEvent[];
  impactStats: ImpactStats | null;
  loading: boolean;
  error: string | null;

  fetchTrialOrgs: (params?: any) => Promise<void>;
  fetchOrgDetail: (orgSlug: string) => Promise<void>;
  fetchBatches: (params?: any) => Promise<void>;
  fetchBatchDetail: (batchNo: string) => Promise<void>;
  fetchHoldRequests: (params?: any) => Promise<void>;
  fetchCalendarEvents: (startDate: string, endDate: string) => Promise<void>;
  fetchImpactStats: (orgSlugs?: string[]) => Promise<void>;
  addOrgToBatch: (batchNo: string, orgSlug: string) => Promise<void>;
  removeOrgFromBatch: (batchNo: string, orgSlug: string) => Promise<void>;
  approveHoldRequest: (id: number, reviewedBy: string) => Promise<void>;
  rejectHoldRequest: (id: number, reviewedBy: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  trialOrgs: [],
  currentOrg: null,
  batches: [],
  currentBatch: null,
  holdRequests: [],
  calendarEvents: [],
  impactStats: null,
  loading: false,
  error: null,

  fetchTrialOrgs: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await trialOrgApi.list(params);
      set({ trialOrgs: response.items, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchOrgDetail: async (orgSlug) => {
    set({ loading: true, error: null });
    try {
      const response = await trialOrgApi.get(orgSlug);
      set({ currentOrg: response.org, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchBatches: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await recoveryBatchApi.list(params);
      set({ batches: response, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchBatchDetail: async (batchNo) => {
    set({ loading: true, error: null });
    try {
      const response = await recoveryBatchApi.get(batchNo);
      set({ currentBatch: response.batch, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchHoldRequests: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await holdRequestApi.list(params);
      set({ holdRequests: response, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchCalendarEvents: async (startDate, endDate) => {
    set({ loading: true, error: null });
    try {
      const response = await trialOrgApi.getCalendar(startDate, endDate);
      set({ calendarEvents: response, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchImpactStats: async (orgSlugs) => {
    set({ loading: true, error: null });
    try {
      const response = await trialOrgApi.getImpactStats(orgSlugs);
      set({ impactStats: response, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addOrgToBatch: async (batchNo, orgSlug) => {
    set({ loading: true, error: null });
    try {
      await recoveryBatchApi.addOrg(batchNo, orgSlug);
      const { fetchBatchDetail, fetchCalendarEvents } = get();
      await fetchBatchDetail(batchNo);
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      await fetchCalendarEvents(
        today.toISOString().split('T')[0],
        nextMonth.toISOString().split('T')[0]
      );
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  removeOrgFromBatch: async (batchNo, orgSlug) => {
    set({ loading: true, error: null });
    try {
      await recoveryBatchApi.removeOrg(batchNo, orgSlug);
      const { fetchBatchDetail, fetchCalendarEvents } = get();
      await fetchBatchDetail(batchNo);
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      await fetchCalendarEvents(
        today.toISOString().split('T')[0],
        nextMonth.toISOString().split('T')[0]
      );
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  approveHoldRequest: async (id, reviewedBy) => {
    set({ loading: true, error: null });
    try {
      await holdRequestApi.approve(id, reviewedBy);
      const { fetchHoldRequests, fetchImpactStats } = get();
      await fetchHoldRequests({ status: 'pending' });
      await fetchImpactStats();
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  rejectHoldRequest: async (id, reviewedBy) => {
    set({ loading: true, error: null });
    try {
      await holdRequestApi.reject(id, reviewedBy);
      const { fetchHoldRequests } = get();
      await fetchHoldRequests({ status: 'pending' });
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}));
