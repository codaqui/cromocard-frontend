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

/** O estado do favorito da carta para quem está logado; o administrador não favorita. */
function useCardFavoriteState(cardId: string) {
  const { user } = useAuth();
  const hidden = user?.role === 'ADMIN';
  const favorite = useCardFavorite(cardId, Boolean(user) && !hidden);
  return { user, hidden, favorited: Boolean(user) && favorite.data?.favorited === true };
}

export function useFavoriteToggle(cardId: string) {
  const { user, hidden, favorited } = useCardFavoriteState(cardId);
  const [loginOpen, setLoginOpen] = useState(false);
  const [notice, setNotice] = useState<FavoriteNotice | null>(null);
  const mutation = useToggleCardFavorite(cardId);

  const toggle = () => {
    const want = !favorited;
    if (!user) return setLoginOpen(true);
    return mutation.mutate(want, {
      onSuccess: () => setNotice({ message: want ? t.added : t.removed, tone: 'success' }),
      onError: (error) => setNotice(failureNotice(error)),
    });
  };

  return {
    hidden,
    favorited,
    isPending: mutation.isPending,
    toggle,
    loginOpen,
    closeLogin: () => setLoginOpen(false),
    notice,
    dismissNotice: () => setNotice(null),
  };
}
