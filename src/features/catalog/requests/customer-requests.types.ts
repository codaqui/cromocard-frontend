import type { CatalogRequestStatus, CatalogRequestType } from './catalog-requests.types';

export interface NamedOption {
  id: string;
  name: string;
}

export interface RequestAlbumOption {
  id: string;
  title: string;
  publisher: string | null;
  franchise: NamedOption | null;
}

export interface RequestLanguage extends NamedOption {
  code: string;
}

/** As opções dos formulários de carta (CCD023) e de álbum (CCD010). */
export interface RequestOptions {
  albums: RequestAlbumOption[];
  categories: NamedOption[];
  rarities: NamedOption[];
  languages: RequestLanguage[];
  /** Editoras já usadas nos álbuns, sugeridas no formulário do álbum (CCD010, R10). */
  publishers: string[];
}

export interface MyCatalogRequest {
  id: string;
  code: string;
  type: CatalogRequestType;
  status: CatalogRequestStatus;
  name: string;
  number: string | null;
  imageUrl: string | null;
  album: string | null;
  category: string | null;
  createdAt: string;
}

export interface CardRequestData {
  name: string;
  number: string;
  albumId: string | null;
  categoryId: string;
  rarityId: string;
  languageId: string;
  releaseYear: number | null;
  frontImageUrl: string;
  backImageUrl: string | null;
}

export interface CreateCardRequestInput {
  type: 'CARD';
  data: CardRequestData;
}

/** Os dados do álbum nas chaves que a aprovação da CCD064 lê (CCD010, L4). */
export interface AlbumRequestData {
  title: string;
  publisher: string;
  year: number;
  categoryId: string;
  totalCards: number | null;
  referenceUrl: string | null;
  languageCode: string | null;
  coverUrl: string | null;
}

export interface CreateAlbumRequestInput {
  type: 'ALBUM';
  data: AlbumRequestData;
}

export type CreateCatalogRequestInput = CreateCardRequestInput | CreateAlbumRequestInput;

export interface StoredRequestImage {
  url: string;
  key: string;
}

export interface PreviewItem {
  /** Linha de cima do cartão: a editora do álbum ou "CARTA AVULSA" (CCD023, L14). */
  eyebrow: string;
  year: number | null;
  imageUrl: string;
  footnote: string | null;
  name: string;
  details: string;
}

export interface SentSummary extends PreviewItem {
  /** Franquia em cima do nome, como no frame 1160-24932 (CCD023, L15). */
  franchise: string;
  chips: string[];
  photosLabel: string;
}
