export interface CardSearchResult {
  id: string;
  name: string;
  number: string | null;
  variant: string | null;
  frontImageUrl: string | null;
  album: { id: string; title: string } | null;
}
