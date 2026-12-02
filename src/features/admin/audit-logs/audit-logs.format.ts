import type { AuditLogSummary } from './audit-logs.types';

const BRASILIA_TIME_ZONE = 'America/Sao_Paulo';
const SHORT_ID_LENGTH = 8;

const dateTimeFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: BRASILIA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const countFormatter = new Intl.NumberFormat('pt-BR');

const averageFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export interface AuditDateTime {
  dateTime: string;
  milliseconds: string;
}

export function formatAuditDateTime(isoDate: string): AuditDateTime {
  const date = new Date(isoDate);
  return {
    dateTime: dateTimeFormatter.format(date),
    milliseconds: String(date.getUTCMilliseconds()).padStart(3, '0'),
  };
}

export function formatCount(value: number): string {
  return countFormatter.format(value);
}

export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

export function shortId(id: string): string {
  return `${id.slice(0, SHORT_ID_LENGTH)}…`;
}

export function reasonOf(details: Record<string, unknown> | null): string | null {
  const reason = details?.reason;
  return typeof reason === 'string' ? reason : null;
}

const variationFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function formatAverage(value: number): string {
  return averageFormatter.format(value);
}

export function formatVariation(variation: number | null): string | null {
  return variation === null ? null : `${variationFormatter.format(variation)}%`;
}

export function auditLogsFileName(now: Date): string {
  return `logs-auditoria-${dateTimeFormatter.format(now).slice(0, 10)}.csv`;
}

export function summaryHintOf({ dailyAverage, variation }: AuditLogSummary): string {
  const average = `Média de ${formatAverage(dailyAverage)} ações por dia`;
  const change = formatVariation(variation);
  return change ? `${average} • ${change} em relação aos 30 dias anteriores` : average;
}
