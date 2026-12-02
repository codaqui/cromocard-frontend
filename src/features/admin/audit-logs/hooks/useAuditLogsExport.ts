import { useState } from 'react';

import { ApiError } from '@/lib/api-error';

import { formatCount } from '../audit-logs.format';
import { useExportAuditLogs } from '../audit-logs.queries';
import type { AuditLogFilters, AuditLogsExportResult } from '../audit-logs.types';

export interface AuditLogsExportNotice {
  tone: 'success' | 'warning';
  message: string;
  detail?: string;
}

export const AUDIT_LOGS_EXPORT_LIMIT = 10_000;

const NO_RECORDS_NOTICE: AuditLogsExportNotice = {
  tone: 'warning',
  message: 'Não há registros para exportar',
  detail: 'Os filtros aplicados não têm registros. Nenhum arquivo foi gerado.',
};

export function exportedNotice({ fileName, total }: AuditLogsExportResult): AuditLogsExportNotice {
  const records = total === 1 ? 'registro' : 'registros';
  return {
    tone: 'success',
    message: 'Arquivo CSV gerado',
    detail: `${fileName} com ${formatCount(total)} ${records} foi baixado. A exportação ficou registrada no log.`,
  };
}

function tooManyNotice(error: ApiError, total: number | undefined): AuditLogsExportNotice {
  const detail =
    total === undefined
      ? error.message
      : `São ${formatCount(total)} registros. Filtre por período, ação ou administrador para exportar até ${formatCount(AUDIT_LOGS_EXPORT_LIMIT)}.`;
  return { tone: 'warning', message: 'Refine os filtros para exportar', detail };
}

function failedNotice(error: Error): AuditLogsExportNotice {
  return { tone: 'warning', message: 'Não foi possível extrair os logs', detail: error.message };
}

export function blockedNotice(error: Error, total?: number): AuditLogsExportNotice {
  if (!(error instanceof ApiError)) return failedNotice(error);
  if (error.code === 'NO_RECORDS') return NO_RECORDS_NOTICE;
  if (error.code === 'TOO_MANY_RECORDS') return tooManyNotice(error, total);
  return failedNotice(error);
}

export function useAuditLogsExport(filters: AuditLogFilters, total?: number) {
  const mutation = useExportAuditLogs();
  const [notice, setNotice] = useState<AuditLogsExportNotice | null>(null);

  const exportLogs = () =>
    mutation.mutate(filters, {
      onSuccess: (result) => setNotice(exportedNotice(result)),
      onError: (error) => setNotice(blockedNotice(error, total)),
    });

  return {
    notice,
    isExporting: mutation.isPending,
    exportLogs,
    dismiss: () => setNotice(null),
  };
}
