import { locationOf } from '../orders/checkout.format';
import type { ListingDetail } from './listing-detail.types';

export const LISTING_NOTICE_STATE = 'listingNotice';

export function noticeOf(state: unknown): string | null {
  const notice = (state as Record<string, unknown> | null)?.[LISTING_NOTICE_STATE];
  return typeof notice === 'string' ? notice : null;
}

export interface ListingBadge {
  kind: 'rarity' | 'album' | 'category';
  label: string;
}

export function badgesOf({ card }: ListingDetail): ListingBadge[] {
  const candidates = [
    { kind: 'rarity' as const, label: card.rarity?.name },
    { kind: 'album' as const, label: card.album?.title },
    { kind: 'category' as const, label: card.category?.name },
  ];
  return candidates.filter((badge): badge is ListingBadge => badge.label !== undefined);
}

export function subtitleOf({ card }: ListingDetail): string {
  const parts = [card.number === null ? undefined : `Nº ${card.number}`, card.album?.title];
  return parts.filter((part) => part !== undefined).join(' • ');
}

export function breadcrumbOf({ card, seller }: ListingDetail): string {
  return ['Início', 'Marketplace', card.name, `Anúncio de ${seller.username ?? 'vendedor'}`].join(
    ' / ',
  );
}

export function sellerLocationOf({ seller }: ListingDetail): string | null {
  return locationOf(seller.location);
}

export function galleryOf({ card }: ListingDetail): string[] {
  return card.frontImageUrl ? [card.frontImageUrl] : [];
}
