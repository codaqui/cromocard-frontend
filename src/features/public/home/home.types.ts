interface Ref {
  id: string;
  name: string;
}

export interface MostWantedCard {
  card: { id: string; name: string; imageUrl: string | null };
  category: Ref | null;
  salesCount: number;
  fromPrice: string | null;
}

export interface RecentListing {
  id: string;
  price: string;
  imageUrl: string | null;
  card: { id: string; name: string };
  category: Ref | null;
  album: { id: string; title: string } | null;
  condition: Ref | null;
  seller: { id: string; username: string | null };
}
