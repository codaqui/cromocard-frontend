import { FormError } from '@/components/FormError/FormError';

import type { ContactSellerAction } from '../../hooks/useContactSellerAction';

export interface ContactSellerFailureProps {
  action: ContactSellerAction;
}

/** Aviso do "Entrar em contato", logo abaixo do quadro do vendedor (1345-381, 1345-649, 1345-917). */
export function ContactSellerFailure({ action }: ContactSellerFailureProps) {
  return <FormError message={action.failure} />;
}
