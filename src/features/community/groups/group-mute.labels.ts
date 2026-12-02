import type { GroupMuteState, MutePeriod } from './group-mute.types';

const HOUR_MS = 60 * 60 * 1000;

export const mutePeriodLabels: Record<MutePeriod, string> = {
  ONE_HOUR: '1 hora',
  EIGHT_HOURS: '8 horas',
  ONE_WEEK: '1 semana',
  UNTIL_REACTIVATED: 'Até eu reativar',
};

export const muteConfirmLabels: Record<MutePeriod, string> = {
  ONE_HOUR: 'Silenciar por 1 hora',
  EIGHT_HOURS: 'Silenciar por 8 horas',
  ONE_WEEK: 'Silenciar por 1 semana',
  UNTIL_REACTIVATED: 'Silenciar até eu reativar',
};

const DURATION_MS: Record<Exclude<MutePeriod, 'UNTIL_REACTIVATED'>, number> = {
  ONE_HOUR: HOUR_MS,
  EIGHT_HOURS: 8 * HOUR_MS,
  ONE_WEEK: 7 * 24 * HOUR_MS,
};

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dateTimeFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

function formatEnd(end: Date, now: Date): string {
  const sameDay = end.toDateString() === now.toDateString();
  return sameDay ? timeFormat.format(end) : dateTimeFormat.format(end).replace(',', ' às');
}

export function mutePauseNotice(period: MutePeriod, now: Date): string {
  const prefix = 'As mensagens continuam chegando no grupo. Só os alertas do sino ficam pausados';
  if (period === 'UNTIL_REACTIVATED') return `${prefix} até você reativar.`;
  return `${prefix} até ${formatEnd(new Date(now.getTime() + DURATION_MS[period]), now)}.`;
}

export function mutedStatusText(state: GroupMuteState, now: Date): string {
  if (state.untilReactivated || !state.mutedUntil) return 'Silenciado até você reativar.';
  return `Silenciado até ${formatEnd(new Date(state.mutedUntil), now)}.`;
}
