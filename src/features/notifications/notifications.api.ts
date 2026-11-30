import { api } from '@/lib/http';

import type {
  ListNotificationsParams,
  Notification,
  NotificationPreferences,
  NotificationsMeta,
} from './notifications.types';

const NOTIFICATIONS_URL = '/me/notifications';
export const MARK_UNREAD_BATCH_SIZE = 500;

function batchesOf<T>(items: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

async function markAsUnreadInBatches(ids: readonly string[]): Promise<{ updated: number }> {
  let updated = 0;
  for (const batch of batchesOf(ids, MARK_UNREAD_BATCH_SIZE)) {
    const result = await api.post<{ updated: number }>(`${NOTIFICATIONS_URL}/mark-unread`, {
      ids: batch,
    });
    updated += result.updated;
  }
  return { updated };
}
const PREFERENCES_URL = '/me/notification-preferences';

export const notificationsApi = {
  list: (params: ListNotificationsParams) =>
    api.getWithMeta<Notification[], NotificationsMeta>(NOTIFICATIONS_URL, params),
  markAsRead: (id: string) => api.patch<Notification>(`${NOTIFICATIONS_URL}/${id}/read`, {}),
  markAllAsRead: () => api.post<{ ids: string[] }>(`${NOTIFICATIONS_URL}/read-all`),
  markAsUnread: markAsUnreadInBatches,
  clearAll: () => api.delete(NOTIFICATIONS_URL),
  remove: (id: string) => api.delete(`${NOTIFICATIONS_URL}/${id}`),
  getPreferences: () => api.get<NotificationPreferences>(PREFERENCES_URL),
  savePreferences: (preferences: NotificationPreferences) =>
    api.patch<NotificationPreferences>(PREFERENCES_URL, preferences),
  restorePreferences: () => api.delete(PREFERENCES_URL),
};
