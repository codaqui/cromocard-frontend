import { api } from '@/lib/http';

import type {
  ListNotificationsParams,
  Notification,
  NotificationPreferences,
  NotificationsMeta,
} from './notifications.types';

const NOTIFICATIONS_URL = '/me/notifications';
const PREFERENCES_URL = '/me/notification-preferences';
export const MARK_UNREAD_MAX_IDS = 500;

const batchesOf = (ids: readonly string[]) =>
  Array.from({ length: Math.ceil(ids.length / MARK_UNREAD_MAX_IDS) }, (_, index) =>
    ids.slice(index * MARK_UNREAD_MAX_IDS, (index + 1) * MARK_UNREAD_MAX_IDS),
  );

/** O backend aceita até 500 ids por chamada; o "Desfazer" de muitas notificações vai em lotes. */
async function markAsUnread(ids: readonly string[]): Promise<{ updated: number }> {
  const results = await Promise.all(
    batchesOf(ids).map((batch) =>
      api.post<{ updated: number }>(`${NOTIFICATIONS_URL}/mark-unread`, { ids: batch }),
    ),
  );
  return { updated: results.reduce((total, { updated }) => total + updated, 0) };
}

export const notificationsApi = {
  list: (params: ListNotificationsParams) =>
    api.getWithMeta<Notification[], NotificationsMeta>(NOTIFICATIONS_URL, params),
  markAsRead: (id: string) => api.patch<Notification>(`${NOTIFICATIONS_URL}/${id}/read`, {}),
  markAllAsRead: () => api.post<{ ids: string[] }>(`${NOTIFICATIONS_URL}/read-all`),
  markAsUnread,
  clearAll: () => api.delete(NOTIFICATIONS_URL),
  remove: (id: string) => api.delete(`${NOTIFICATIONS_URL}/${id}`),
  getPreferences: () => api.get<NotificationPreferences>(PREFERENCES_URL),
  savePreferences: (preferences: NotificationPreferences) =>
    api.patch<NotificationPreferences>(PREFERENCES_URL, preferences),
  restorePreferences: () => api.delete(PREFERENCES_URL),
};
