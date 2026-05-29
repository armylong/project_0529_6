import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trialOrgApi } from '../api';
import { recoveryBatchApi } from '../api';
import { holdRequestApi } from '../api';

export function useTrialOrgs(params?: any) {
  return useQuery({
    queryKey: ['trial-orgs', params],
    queryFn: () => trialOrgApi.list(params)
  });
}

export function useTrialOrg(orgSlug: string) {
  return useQuery({
    queryKey: ['trial-org', orgSlug],
    queryFn: () => trialOrgApi.get(orgSlug),
    enabled: !!orgSlug
  });
}

export function useCalendarEvents(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['calendar-events', startDate, endDate],
    queryFn: () => trialOrgApi.getCalendar(startDate, endDate),
    enabled: !!startDate && !!endDate
  });
}

export function useImpactStats(orgSlugs?: string[]) {
  return useQuery({
    queryKey: ['impact-stats', orgSlugs],
    queryFn: () => trialOrgApi.getImpactStats(orgSlugs)
  });
}

export function useBatches(params?: any) {
  return useQuery({
    queryKey: ['batches', params],
    queryFn: () => recoveryBatchApi.list(params)
  });
}

export function useBatch(batchNo: string) {
  return useQuery({
    queryKey: ['batch', batchNo],
    queryFn: () => recoveryBatchApi.get(batchNo),
    enabled: !!batchNo
  });
}

export function useHoldRequests(params?: any) {
  return useQuery({
    queryKey: ['hold-requests', params],
    queryFn: () => holdRequestApi.list(params)
  });
}

export function useAddOrgToBatch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ batchNo, orgSlug }: { batchNo: string; orgSlug: string }) =>
      recoveryBatchApi.addOrg(batchNo, orgSlug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['batch'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    }
  });
}

export function useRemoveOrgFromBatch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ batchNo, orgSlug }: { batchNo: string; orgSlug: string }) =>
      recoveryBatchApi.removeOrg(batchNo, orgSlug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['batch'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    }
  });
}

export function useApproveHoldRequest() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reviewedBy }: { id: number; reviewedBy: string }) =>
      holdRequestApi.approve(id, reviewedBy),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hold-requests'] });
      queryClient.invalidateQueries({ queryKey: ['impact-stats'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    }
  });
}

export function useRejectHoldRequest() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reviewedBy }: { id: number; reviewedBy: string }) =>
      holdRequestApi.reject(id, reviewedBy),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hold-requests'] });
    }
  });
}
