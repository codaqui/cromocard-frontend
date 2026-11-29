export interface NotificationNavigationState {
  fromNotification: true;
}

export const fromNotificationState: NotificationNavigationState = { fromNotification: true };

export function isFromNotification(state: unknown): state is NotificationNavigationState {
  return typeof state === 'object' && state !== null && 'fromNotification' in state;
}
