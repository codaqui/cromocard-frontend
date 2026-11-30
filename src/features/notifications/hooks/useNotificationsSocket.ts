import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent } from 'react';

import { connectSocket } from '@/lib/socket';

import { addIncomingNotification, notificationsKeys } from '../notifications.cache';
import type { Notification } from '../notifications.types';

export const NOTIFICATION_NEW_EVENT = 'notification:new';

export function useNotificationsSocket(onIncoming: (notification: Notification) => void) {
  const queryClient = useQueryClient();
  const receive = useEffectEvent((notification: Notification) => {
    addIncomingNotification(queryClient, notification);
    onIncoming(notification);
  });

  useEffect(() => {
    const socket = connectSocket();
    const listener = (notification: Notification) => receive(notification);
    const catchUp = () => {
      void queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() });
    };
    socket.on(NOTIFICATION_NEW_EVENT, listener);
    socket.on('connect', catchUp);
    return () => {
      socket.off(NOTIFICATION_NEW_EVENT, listener);
      socket.off('connect', catchUp);
    };
  }, [queryClient]);
}
