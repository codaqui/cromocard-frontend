import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { groupMuteApi } from './group-mute.api';
import { mutedStatusText, mutePauseNotice } from './group-mute.labels';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), put: vi.fn(), delete: vi.fn() } }));

const http = vi.mocked(api);
const NOW = new Date(2026, 11, 1, 15, 12);

describe('groupMuteApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('consulta, silencia e reativa por /groups/:id/mute', async () => {
    await groupMuteApi.state('g1');
    await groupMuteApi.mute('g1', 'ONE_HOUR');
    await groupMuteApi.unmute('g1');

    expect(http.get.mock.calls).toEqual([['/groups/g1/mute']]);
    expect(http.put.mock.calls).toEqual([['/groups/g1/mute', { period: 'ONE_HOUR' }]]);
    expect(http.delete.mock.calls).toEqual([['/groups/g1/mute']]);
  });
});

describe('mutePauseNotice', () => {
  it('no mesmo dia mostra só a hora do fim', () => {
    expect(mutePauseNotice('EIGHT_HOURS', NOW)).toBe(
      'As mensagens continuam chegando no grupo. Só os alertas do sino ficam pausados até 23:12.',
    );
  });

  it('em outro dia mostra a data e a hora', () => {
    expect(mutePauseNotice('ONE_WEEK', NOW)).toContain('até 08/12 às 15:12.');
  });

  it('sem prazo diz até você reativar', () => {
    expect(mutePauseNotice('UNTIL_REACTIVATED', NOW)).toContain('até você reativar.');
  });
});

describe('mutedStatusText', () => {
  it('mostra o fim do silêncio ou "até você reativar"', () => {
    const end = new Date(2026, 11, 1, 16, 12).toISOString();

    expect(mutedStatusText({ mutedUntil: end, untilReactivated: false }, NOW)).toBe(
      'Silenciado até 16:12.',
    );
    expect(mutedStatusText({ mutedUntil: end, untilReactivated: true }, NOW)).toBe(
      'Silenciado até você reativar.',
    );
  });
});
