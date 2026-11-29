import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { notificationsApi } from './notifications.api';
import { NOTIFICATION_EVENTS } from './notifications.types';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getWithMeta: vi.fn(), patch: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const callsOf = (method: keyof typeof api) => vi.mocked(api)[method].mock.calls;

describe('notificationsApi', () => {
  it('list busca a página de notificações com o filtro, o limite e o cursor', () => {
    void notificationsApi.list({ filter: 'MESSAGES', limit: 50, cursor: 'n-1' });
    expect(callsOf('getWithMeta')[0]).toEqual([
      '/me/notifications',
      { filter: 'MESSAGES', limit: 50, cursor: 'n-1' },
    ]);
  });

  it('markAsRead marca a notificação pelo id', () => {
    void notificationsApi.markAsRead('n-1');
    expect(callsOf('patch')[0]).toEqual(['/me/notifications/n-1/read', {}]);
  });

  it('CA4, CA10: marca todas como lidas e desfaz com os ids recebidos', () => {
    void notificationsApi.markAllAsRead();
    void notificationsApi.markAsUnread(['n-1', 'n-2']);

    expect(callsOf('post')).toEqual([
      ['/me/notifications/read-all'],
      ['/me/notifications/mark-unread', { ids: ['n-1', 'n-2'] }],
    ]);
  });

  it('CA1, CA11: limpa a central inteira e exclui uma notificação pelo id', () => {
    void notificationsApi.clearAll();
    void notificationsApi.remove('n-1');

    expect(callsOf('delete')).toEqual([['/me/notifications'], ['/me/notifications/n-1']]);
  });

  it('lê, salva com PATCH e restaura as preferências de aviso (ADR-011)', () => {
    const preferences = {
      channels: { inApp: true, email: false },
      events: NOTIFICATION_EVENTS.map((event) => ({ event, inApp: true, email: true })),
    };

    void notificationsApi.getPreferences();
    void notificationsApi.savePreferences(preferences);
    void notificationsApi.restorePreferences();

    expect(callsOf('get')[0]).toEqual(['/me/notification-preferences']);
    expect(callsOf('patch')[0]).toEqual(['/me/notification-preferences', preferences]);
    expect(callsOf('delete')[0]).toEqual(['/me/notification-preferences']);
  });
});
