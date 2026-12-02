import type { AlbumCardCounts } from '../album-detail/album-detail.types';

export interface ShareCardSummary {
  cardId: string;
  name: string;
  number: string | null;
  frontImageUrl: string | null;
}

export interface AlbumHighlight extends ShareCardSummary {
  /** Média de venda dos últimos 30 dias, em reais (`"4250.00"`). */
  averagePrice: string;
}

/** O cartão do modal, da imagem e da página pública (R3, R14, R15). */
export interface AlbumShareCard {
  albumId: string;
  title: string;
  coverUrl: string | null;
  totalCards: number;
  username: string | null;
  counts: AlbumCardCounts;
  estimatedValue: string;
  highlights: AlbumHighlight[];
  updatedAt: string;
}

/** `GET /collections/me/albums/:albumId/share`: o cartão, a privacidade da coleção e a opção das faltantes. */
export interface AlbumShare extends AlbumShareCard {
  collectionPublic: boolean;
  showMissingOnShare: boolean;
}

/** `GET /collections/shared/:username/albums/:albumId`: a página do link, sem login (R9). */
export interface SharedAlbum extends AlbumShareCard {
  missingCards: ShareCardSummary[] | null;
}

export type ShareNetwork = 'whatsapp' | 'x' | 'facebook';
