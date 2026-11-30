import { useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { ApiError, HTTP_NOT_FOUND, HTTP_UNPROCESSABLE_ENTITY } from '@/lib/api-error';

import { failedNotice, favoritesTexts as t } from '../favorites.labels';
import { useFavoriteStatus, useSetFavorite } from '../favorites.queries';
import type { FavoriteNotice, FavoriteTarget } from '../favorites.types';
import { useFavoriteNotice } from './useFavoriteNotice';

const UNAVAILABLE_STATUSES: ReadonlySet<number> = new Set([
  HTTP_NOT_FOUND,
  HTTP_UNPROCESSABLE_ENTITY,
]);

const failureNotice = (target: FavoriteTarget, error: unknown): FavoriteNotice =>
  error instanceof ApiError && UNAVAILABLE_STATUSES.has(error.status)
    ? { message: t.byTarget[target].unavailable, tone: 'warning' }
    : failedNotice;

function useChangeWithNotice(target: FavoriteTarget, id: string) {
  const { setNotice, ...feedback } = useFavoriteNotice();
  const mutation = useSetFavorite(target);
  const texts = t.byTarget[target];

  const change = (favorited: boolean) =>
    mutation.mutate(
      { id, favorited },
      {
        onSuccess: () =>
          setNotice({ message: favorited ? texts.added : texts.removed, tone: 'success' }),
        onError: (error) => setNotice(failureNotice(target, error)),
      },
    );

  return { change, isPending: mutation.isPending, ...feedback };
}

export function useFavoriteToggle(target: FavoriteTarget, id: string) {
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const status = useFavoriteStatus(target, id, Boolean(user));
  const { change, ...feedback } = useChangeWithNotice(target, id);
  const favorited = Boolean(user) && status.data?.favorited === true;

  return {
    favorited,
    label: favorited ? t.byTarget[target].favorited : t.favorite,
    toggle: (want = !favorited) => (user ? change(want) : setLoginOpen(true)),
    loginOpen,
    closeLogin: () => setLoginOpen(false),
    ...feedback,
  };
}
