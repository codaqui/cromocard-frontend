import { useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { favoritesTexts as t } from '../favorites.labels';
import { useCardFavorite, useToggleCardFavorite } from '../favorites.queries';

export interface FavoriteNotice {
  message: string;
  tone: 'success' | 'warning' | 'danger';
}

const failureNotice = (error: unknown): FavoriteNotice =>
  error instanceof ApiError && error.status === HTTP_NOT_FOUND
    ? { message: t.unavailable, tone: 'warning' }
    : { message: t.failed, tone: 'danger' };

export function useFavoriteToggle(cardId: string) {
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [notice, setNotice] = useState<FavoriteNotice | null>(null);
  const favorite = useCardFavorite(cardId, Boolean(user));
  const mutation = useToggleCardFavorite(cardId);
  const favorited = Boolean(user) && favorite.data?.favorited === true;

  const toggle = (want = !favorited) => {
    if (!user) return setLoginOpen(true);
    return mutation.mutate(want, {
      onSuccess: () => setNotice({ message: want ? t.added : t.removed, tone: 'success' }),
      onError: (error) => setNotice(failureNotice(error)),
    });
  };

  return {
    favorited,
    isPending: mutation.isPending,
    toggle,
    loginOpen,
    closeLogin: () => setLoginOpen(false),
    notice,
    dismissNotice: () => setNotice(null),
  };
}
