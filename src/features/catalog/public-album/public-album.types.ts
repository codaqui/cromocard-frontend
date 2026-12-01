export interface PublicAlbum {
  id: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  year: number | null;
  totalCards: number;
  category: { id: string; name: string } | null;
}

export interface AlbumCard {
  id: string;
  number: string | null;
  name: string;
  frontImageUrl: string | null;
}
