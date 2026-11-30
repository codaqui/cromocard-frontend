import { useState } from 'react';

import { notificationsTexts } from '../notifications.labels';
import {
  useClearNotifications,
  useMarkAllAsRead,
  useMarkAsUnread,
  useRemoveNotification,
} from '../notifications.queries';
import type { Notification } from '../notifications.types';
import { useCentralFeedback } from './centralFeedback';

export function useMarkAllWithUndo() {
  const { dismiss, succeed, fail } = useCentralFeedback();
  const { mutate: markAll, isPending } = useMarkAllAsRead();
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
    isPending,
    markAllAsRead: () => markAll(undefined, { onSuccess: offerUndo, onError: fail }),
  };
}

export function useClearCentral(total?: number) {
  const { succeed, inform, fail } = useCentralFeedback();
  const [confirming, setConfirming] = useState(false);
  const { mutate: clearAll, isPending } = useClearNotifications();
  const close = () => setConfirming(false);
  return {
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
  const { succeed, fail } = useCentralFeedback();
  const { mutate: remove } = useRemoveNotification();
  return {
    remove: ({ id }: Notification) =>
      remove(id, { onSuccess: () => succeed(notificationsTexts.removed), onError: fail }),
  };
}
