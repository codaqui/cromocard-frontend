import type { AlbumShare, AlbumShareCard, SharedAlbum } from './album-share.types';

/** A Copa do frame 1160-25301 com os dados do seed: 44 de 54, 6 repetidas e três destaques. */
export const COPA_CARD: AlbumShareCard = {
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  coverUrl: null,
  totalCards: 54,
  username: 'elisa.raras',
  counts: { all: 54, owned: 44, missing: 10, duplicateCards: 5, extraCopies: 6 },
  estimatedValue: '12785.00',
  highlights: [
    {
      cardId: 'messi',
      name: 'Lionel Messi',
      number: '10',
      frontImageUrl: 'https://cdn/messi.png',
      averagePrice: '4250.00',
    },
    {
      cardId: 'vini',
      name: 'Vinicius Jr',
      number: '7',
      frontImageUrl: null,
      averagePrice: '1890.50',
    },
    { cardId: 'escudo', name: 'Escudo', number: null, frontImageUrl: null, averagePrice: '380.00' },
  ],
  updatedAt: new Date(2026, 11, 1, 14, 32).toISOString(),
};

export const COPA_SHARE: AlbumShare = {
  ...COPA_CARD,
  collectionPublic: true,
  showMissingOnShare: true,
};

export const COPA_SHARED: SharedAlbum = {
  ...COPA_CARD,
  missingCards: [
    { cardId: 'mbappe', name: 'Kylian Mbappé', number: '9', frontImageUrl: null },
    { cardId: 'kane', name: 'Harry Kane', number: '11', frontImageUrl: 'https://cdn/kane.png' },
  ],
};
