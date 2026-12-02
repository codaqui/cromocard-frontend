export interface NamedEntity {
  id: string;
  name: string;
}

export interface PublicListing {
  id: string;
  price: string;
  imageUrl: string | null;
  card: { id: string; name: string };
  category: NamedEntity | null;
  album: { id: string; title: string } | null;
  condition: NamedEntity | null;
  seller: { id: string; username: string | null };
}
