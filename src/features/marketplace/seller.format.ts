import type { SellerLocation } from './seller.types';

export function locationOf(location: SellerLocation | null): string | null {
  return location ? `${location.city} - ${location.state}` : null;
}
