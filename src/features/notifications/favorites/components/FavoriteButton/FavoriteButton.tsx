import { Button } from '@/components/Button/Button';
import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';

import { favoritesTexts as t } from '../../favorites.labels';
import { useFavoriteToggle } from '../../hooks/useFavoriteToggle';

export function FavoriteButton({ cardId }: { cardId: string }) {
  const favorite = useFavoriteToggle(cardId);
  if (favorite.hidden) return null;
  return (
    <>
      <Button variant="secondary" disabled={favorite.isPending} onClick={() => favorite.toggle()}>
        {favorite.favorited ? (
          <>
            <span aria-hidden="true">♥</span> {t.favorited}
          </>
        ) : (
          t.favorite
        )}
      </Button>
      <LoginRequiredDialog open={favorite.loginOpen} onClose={favorite.closeLogin} />
      <Toast
        message={favorite.notice?.message ?? null}
        tone={favorite.notice?.tone}
        onDismiss={favorite.dismissNotice}
      />
    </>
  );
}
