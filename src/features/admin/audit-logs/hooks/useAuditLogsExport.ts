import { useState } from 'react';

import { useExportAuditLogs } from '../audit-logs.queries';
import type { AuditLogFilters } from '../audit-logs.types';

export interface AuditLogsExportNotice {
  tone: 'success' | 'warning';
  message: string;
  detail?: string;
}

const EXPORT_FAILED = 'Não foi possível extrair os logs';

export function exportedNotice(total: number): AuditLogsExportNotice {
  const records = total === 1 ? 'registro' : 'registros';
  return {
    tone: 'success',
    message: 'Logs extraídos',
    detail: `Arquivo CSV gerado com ${total} ${records}`,
  };
}

function blockedNotice(error: Error): AuditLogsExportNotice {
  return { tone: 'warning', message: EXPORT_FAILED, detail: error.message };
}

export function useAuditLogsExport(filters: AuditLogFilters) {
  const mutation = useExportAuditLogs();
  const [notice, setNotice] = useState<AuditLogsExportNotice | null>(null);

  const exportLogs = () =>
    mutation.mutate(filters, {
      onSuccess: (total) => setNotice(exportedNotice(total)),
      onError: (error) => setNotice(blockedNotice(error)),
    });

  return {
    notice,
    isExporting: mutation.isPending,
    exportLogs,
    dismiss: () => setNotice(null),
  };
}
