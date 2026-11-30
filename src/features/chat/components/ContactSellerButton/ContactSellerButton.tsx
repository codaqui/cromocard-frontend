import { Button } from '@/components/Button/Button';

import { listingContactTexts } from '../../chat.labels';
import type { ContactSellerAction } from '../../hooks/useContactSellerAction';

export interface ContactSellerButtonProps {
  action: ContactSellerAction;
}

export function ContactSellerButton({ action }: ContactSellerButtonProps) {
  if (action.isOwnListing) return null;
  return (
    <Button variant="secondary" onClick={action.start} disabled={action.isPending}>
      {listingContactTexts.button}
    </Button>
  );
}
