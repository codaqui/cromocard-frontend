import { Button } from '@/components/Button/Button';
import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';

import type { FavoriteTarget } from '../../favorites.types';
import { useFavoriteToggle } from '../../hooks/useFavoriteToggle';

interface FavoriteButtonProps {
  target: FavoriteTarget;
  id: string;
}

export function FavoriteButton({ target, id }: FavoriteButtonProps) {
  const favorite = useFavoriteToggle(target, id);
  return (
    <>
      <Button
        variant="secondary"
        aria-pressed={favorite.favorited}
        disabled={favorite.isPending}
        onClick={() => favorite.toggle()}
      >
        {favorite.label}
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
