import { useState } from 'react';

import type { ToastAction } from '@/components/Toast/Toast';

import { notificationsTexts as t } from '../notifications.labels';
import { useMarkAllAsRead, useMarkAsUnread } from '../notifications.queries';

export interface CentralFeedback {
  message: string;
  tone: 'success' | 'danger';
  action?: ToastAction;
}

export function useFeedback() {
  const [feedback, setFeedback] = useState<CentralFeedback | null>(null);
  return {
    feedback,
    dismiss: () => setFeedback(null),
    succeed: (message: string, action?: ToastAction) =>
      setFeedback({ message, tone: 'success', action }),
    fail: () => setFeedback({ message: t.actionError, tone: 'danger' }),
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
      succeed(t.markedAsRead(ids.length), { label: t.undo, onClick: () => undo(ids) });
  };
  return {
    feedback,
    dismiss,
    markAllAsRead: () => markAll(undefined, { onSuccess: offerUndo, onError: fail }),
  };
}
