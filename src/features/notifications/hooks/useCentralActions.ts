import { useState } from 'react';

import type { ToastAction } from '@/components/Toast/Toast';

import { notificationsTexts } from '../notifications.labels';
import {
  useClearNotifications,
  useMarkAllAsRead,
  useMarkAsUnread,
  useRemoveNotification,
} from '../notifications.queries';
import type { Notification } from '../notifications.types';

export interface CentralFeedback {
  message: string;
  tone: 'success' | 'danger' | 'warning';
  action?: ToastAction;
}

export function useFeedback() {
  const [feedback, setFeedback] = useState<CentralFeedback | null>(null);
  return {
    feedback,
    dismiss: () => setFeedback(null),
    succeed: (message: string, action?: ToastAction) =>
      setFeedback({ message, tone: 'success', action }),
    inform: (message: string) => setFeedback({ message, tone: 'warning' }),
    fail: () => setFeedback({ message: notificationsTexts.actionError, tone: 'danger' }),
  };
}

export function useMarkAllWithUndo() {
  const { feedback, dismiss, succeed, fail } = useFeedback();
  const { mutate: markAll } = useMarkAllAsRead();
  const { mutate: markUnread } = useMarkAsUnread();
  const undo = (ids: string[]) => {
    dismiss();
    markUnread(ids, { onError: fail });
  };
  const offerUndo = ({ ids }: { ids: string[] }) => {
    if (ids.length > 0)
      succeed(notificationsTexts.markedAsRead(ids.length), {
        label: notificationsTexts.undo,
        onClick: () => undo(ids),
      });
  };
  return {
    feedback,
    dismiss,
    markAllAsRead: () => markAll(undefined, { onSuccess: offerUndo, onError: fail }),
  };
}

export function useClearCentral(total?: number) {
  const { feedback, dismiss, succeed, inform, fail } = useFeedback();
  const [confirming, setConfirming] = useState(false);
  const { mutate: clearAll, isPending } = useClearNotifications();
  const close = () => setConfirming(false);
  return {
    feedback,
    dismiss,
    confirming,
    isPending,
    cancel: close,
    request: () => (total === 0 ? inform(notificationsTexts.alreadyEmpty) : setConfirming(true)),
    confirm: () =>
      clearAll(undefined, {
        onSuccess: () => succeed(notificationsTexts.cleared),
        onError: fail,
        onSettled: close,
      }),
  };
}

export function useRemoveWithFeedback() {
  const { feedback, dismiss, succeed, fail } = useFeedback();
  const { mutate: remove } = useRemoveNotification();
  return {
    feedback,
    dismiss,
    remove: ({ id }: Notification) =>
      remove(id, { onSuccess: () => succeed(notificationsTexts.removed), onError: fail }),
  };
}
