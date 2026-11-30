import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api-error';

import { listingContactTexts } from '../chat.labels';
import type { ContactListing } from '../chat.types';
import { moderationTexts } from '../moderation/contact-moderation.labels';
import { useContactSeller } from './useContactSeller';

export interface ContactSellerTarget {
  listing: ContactListing;
  seller: { id: string; username: string };
  onLoginRequired: () => void;
}

function failureOf(error: unknown, username: string): string | undefined {
  if (!error) return undefined;
  const code = error instanceof ApiError ? error.code : null;
  if (code === 'CONTACT_BLOCKED') return moderationTexts.blockedByMe(`@${username}`);
  if (code === 'SELLER_UNAVAILABLE') return listingContactTexts.sellerUnavailable;
  return listingContactTexts.failure;
}

/**
 * Estado do "Entrar em contato" de um anúncio. O botão e o aviso são montados
 * em lugares diferentes: o aviso fica abaixo do quadro do vendedor (1345-381).
 */
export function useContactSellerAction({ listing, seller, onLoginRequired }: ContactSellerTarget) {
  const { user } = useAuth();
  const contact = useContactSeller(listing);
  return {
    isOwnListing: user?.id === seller.id,
    isPending: contact.isPending,
    failure: failureOf(contact.error, seller.username),
    start: () => (user ? contact.mutate() : onLoginRequired()),
  };
}

export type ContactSellerAction = ReturnType<typeof useContactSellerAction>;
