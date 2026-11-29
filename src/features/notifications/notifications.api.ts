import { api } from '@/lib/http';

import type {
  ListNotificationsParams,
  Notification,
  NotificationPreferences,
  NotificationsMeta,
} from './notifications.types';

const NOTIFICATIONS_URL = '/me/notifications';
const PREFERENCES_URL = '/me/notification-preferences';

export const notificationsApi = {
  list: (params: ListNotificationsParams) =>
    api.getWithMeta<Notification[], NotificationsMeta>(NOTIFICATIONS_URL, params),
  markAsRead: (id: string) => api.patch<Notification>(`${NOTIFICATIONS_URL}/${id}/read`, {}),
  markAllAsRead: () => api.post<{ ids: string[] }>(`${NOTIFICATIONS_URL}/read-all`),
  markAsUnread: (ids: readonly string[]) =>
    api.post<{ updated: number }>(`${NOTIFICATIONS_URL}/mark-unread`, { ids }),
  clearAll: () => api.delete(NOTIFICATIONS_URL),
  remove: (id: string) => api.delete(`${NOTIFICATIONS_URL}/${id}`),
  getPreferences: () => api.get<NotificationPreferences>(PREFERENCES_URL),
  savePreferences: (preferences: NotificationPreferences) =>
    api.patch<NotificationPreferences>(PREFERENCES_URL, preferences),
  restorePreferences: () => api.delete(PREFERENCES_URL),
};
