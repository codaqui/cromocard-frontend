import { FormError } from '@/components/FormError/FormError';

import type { ContactSellerAction } from '../../hooks/useContactSellerAction';

export interface ContactSellerFailureProps {
  action: ContactSellerAction;
}

export function ContactSellerFailure({ action }: ContactSellerFailureProps) {
  return <FormError message={action.failure} />;
}
