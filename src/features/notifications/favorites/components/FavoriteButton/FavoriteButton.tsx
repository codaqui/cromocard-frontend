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
  if (favorite.hidden) return null;
  return (
    <>
      <Button variant="secondary" disabled={favorite.isPending} onClick={() => favorite.toggle()}>
        {favorite.favorited && <span aria-hidden="true">♥ </span>}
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
