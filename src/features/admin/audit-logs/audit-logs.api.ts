import { api } from '@/lib/http';

import type {
  AuditLogDetail,
  AuditLogExportFile,
  AuditLogFilters,
  AuditLogListItem,
  AuditLogListMeta,
  AuditLogSummary,
  ListAuditLogsParams,
} from './audit-logs.types';

const BASE_PATH = '/admin/audit-logs';

export const auditLogsApi = {
  list: (params: ListAuditLogsParams) =>
    api.getPage<AuditLogListItem, AuditLogListMeta>(BASE_PATH, params),
  getById: (id: string) => api.get<AuditLogDetail>(`${BASE_PATH}/${id}`),
  summary: () => api.get<AuditLogSummary>(`${BASE_PATH}/summary`),
  export: async (filters: AuditLogFilters): Promise<AuditLogExportFile> => {
    const { blob, headers } = await api.getFile(`${BASE_PATH}/export`, filters);
    return { blob, total: Number(headers['x-total-count'] ?? 0) };
  },
};
