import { Button } from '@/components/Button/Button';
import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';

import { favoritesTexts as t } from '../../favorites.labels';
import { useFavoriteToggle } from '../../hooks/useFavoriteToggle';

export function FavoriteButton({ cardId }: { cardId: string }) {
  const favorite = useFavoriteToggle(cardId);
  return (
    <>
      <Button
        variant="secondary"
        aria-pressed={favorite.favorited}
        disabled={favorite.isPending}
        onClick={() => favorite.toggle()}
      >
        {favorite.favorited ? t.favorited : t.favorite}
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
