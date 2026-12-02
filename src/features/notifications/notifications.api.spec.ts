import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { MARK_UNREAD_BATCH_SIZE, notificationsApi } from './notifications.api';
import { NOTIFICATION_EVENTS } from './notifications.types';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getWithMeta: vi.fn(), patch: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const callsOf = (method: keyof typeof api) => vi.mocked(api)[method].mock.calls;
const idsUpTo = (count: number) => Array.from({ length: count }, (_, index) => `n-${index + 1}`);

describe('notificationsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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
    vi.mocked(api).post.mockResolvedValue({ updated: 2 });
    void notificationsApi.markAllAsRead();
    void notificationsApi.markAsUnread(['n-1', 'n-2']);

    expect(callsOf('post')).toEqual([
      ['/me/notifications/read-all'],
      ['/me/notifications/mark-unread', { ids: ['n-1', 'n-2'] }],
    ]);
  });

  it('CA10: o "Desfazer" de 501 notificações vai em dois lotes, de 500 e de 1', async () => {
    const ids = idsUpTo(501);
    vi.mocked(api).post.mockImplementation((_url, body) =>
      Promise.resolve({ updated: (body as { ids: string[] }).ids.length }),
    );

    const result = await notificationsApi.markAsUnread(ids);

    expect(MARK_UNREAD_BATCH_SIZE).toBe(500);
    expect(callsOf('post')).toEqual([
      ['/me/notifications/mark-unread', { ids: ids.slice(0, 500) }],
      ['/me/notifications/mark-unread', { ids: ['n-501'] }],
    ]);
    expect(result).toEqual({ updated: 501 });
  });

  it('CA10: o "Desfazer" de 500 notificações vai numa chamada só', async () => {
    const ids = idsUpTo(500);
    vi.mocked(api).post.mockResolvedValue({ updated: 500 });

    const result = await notificationsApi.markAsUnread(ids);

    expect(callsOf('post')).toEqual([['/me/notifications/mark-unread', { ids }]]);
    expect(result).toEqual({ updated: 500 });
  });

  it('CA10: com mais de 500 ids, o desfazer vai em lotes de 500 e soma as atualizadas', async () => {
    vi.mocked(api).post.mockClear();
    vi.mocked(api).post.mockImplementation((_url: string, body?: unknown) =>
      Promise.resolve({ updated: (body as { ids: string[] }).ids.length }),
    );
    const ids = Array.from({ length: 1001 }, (_, index) => `n-${String(index)}`);

    const result = await notificationsApi.markAsUnread(ids);

    expect(callsOf('post').map(([, body]) => (body as { ids: string[] }).ids.length)).toEqual([
      500, 500, 1,
    ]);
    expect(callsOf('post')[2]).toEqual(['/me/notifications/mark-unread', { ids: ['n-1000'] }]);
    expect(result).toEqual({ updated: 1001 });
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
