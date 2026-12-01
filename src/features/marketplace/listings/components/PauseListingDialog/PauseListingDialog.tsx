import { Icon } from '@/components/Icon/Icon';

import type { SellerListing } from '../../listings.types';
import { ListingActionDialog } from '../ListingActionDialog/ListingActionDialog';

interface PauseListingDialogProps {
  listing: SellerListing;
  isPausing: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const PAUSE_CONFIRM = { label: 'Pausar anúncio', icon: 'pause', variant: 'primary' } as const;

export function PauseListingDialog({ isPausing, ...props }: PauseListingDialogProps) {
  return (
    <ListingActionDialog
      {...props}
      title="Pausar anúncio"
      subtitle="O anúncio sai do marketplace temporariamente. Você pode reativá-lo quando quiser."
      tone="warning"
      badge={<Icon name="pause" size={20} />}
      confirm={PAUSE_CONFIRM}
      isConfirming={isPausing}
    />
  );
}
