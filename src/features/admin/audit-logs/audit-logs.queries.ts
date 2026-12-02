import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { downloadFile } from '@/lib/download-file';

import { auditLogsApi } from './audit-logs.api';
import { auditLogsFileName } from './audit-logs.format';
import type {
  AuditLogFilters,
  AuditLogsExportResult,
  ListAuditLogsParams,
} from './audit-logs.types';

export const auditLogsKeys = {
  all: ['admin', 'audit-logs'] as const,
  list: (params: ListAuditLogsParams) => [...auditLogsKeys.all, 'list', params] as const,
  detail: (id: string) => [...auditLogsKeys.all, 'detail', id] as const,
  summary: () => [...auditLogsKeys.all, 'summary'] as const,
};

export function useAuditLogs(params: ListAuditLogsParams) {
  return useQuery({
    queryKey: auditLogsKeys.list(params),
    queryFn: () => auditLogsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAuditLogDetail(id: string) {
  return useQuery({
    queryKey: auditLogsKeys.detail(id),
    queryFn: () => auditLogsApi.getById(id),
  });
}

export function useAuditLogSummary() {
  return useQuery({
    queryKey: auditLogsKeys.summary(),
    queryFn: auditLogsApi.summary,
  });
}

export function useExportAuditLogs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (filters: AuditLogFilters): Promise<AuditLogsExportResult> => {
      const { blob, total } = await auditLogsApi.export(filters);
      const fileName = auditLogsFileName(new Date());
      downloadFile(blob, fileName);
      return { fileName, total };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: auditLogsKeys.all }),
  });
}
