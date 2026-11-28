export interface SellerLocation {
  city: string;
  state: string;
}

type Named = { name: string } | null;

export interface ListingDetail {
  id: string;
  price: string;
  availableQuantity: number;
  availability: 'AVAILABLE' | 'UNAVAILABLE';
  card: {
    id: string;
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    album: { title: string } | null;
    category: Named;
    rarity: Named;
    language: Named;
  };
  condition: Named;
  seller: { id: string; username: string | null; location: SellerLocation | null };
}
