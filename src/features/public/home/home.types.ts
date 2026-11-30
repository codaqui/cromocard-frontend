interface NamedEntity {
  id: string;
  name: string;
}

export interface MostWantedCard {
  card: { id: string; name: string; imageUrl: string | null };
  category: NamedEntity | null;
  salesCount: number;
  fromPrice: string | null;
}

export interface RecentListing {
  id: string;
  price: string;
  imageUrl: string | null;
  card: { id: string; name: string };
  category: NamedEntity | null;
  album: { id: string; title: string } | null;
  condition: NamedEntity | null;
  seller: { id: string; username: string | null };
}
