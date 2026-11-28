import { describe, expect, it } from 'vitest';

import {
  badgesOf,
  breadcrumbOf,
  galleryOf,
  sellerLocationOf,
  subtitleOf,
} from './listing-detail.format';
import { messiListing } from './test/listingDetailFixtures';

const bare = {
  ...messiListing,
  card: {
    ...messiListing.card,
    number: null,
    frontImageUrl: null,
    album: null,
    rarity: null,
    category: null,
  },
  seller: { id: 's', username: null, location: null },
};

describe('listing-detail.format', () => {
  it('R25: selos de raridade, coleção e categoria, na ordem do Figma', () => {
    expect(badgesOf(messiListing).map(({ label }) => label)).toEqual([
      'Lendária',
      'Copa do Mundo 2026',
      'Seleções',
    ]);
    expect(badgesOf(bare)).toEqual([]);
  });

  it('R25: subtítulo, caminho, cidade e galeria, com os dados faltando', () => {
    expect([subtitleOf(messiListing), subtitleOf(bare)]).toEqual([
      'Nº 10 • Copa do Mundo 2026',
      '',
    ]);
    expect(breadcrumbOf(bare)).toBe('Início / Marketplace / Lionel Messi / Anúncio de vendedor');
    expect([sellerLocationOf(messiListing), sellerLocationOf(bare)]).toEqual([
      'São Paulo - SP',
      null,
    ]);
    expect([galleryOf(messiListing), galleryOf(bare)]).toEqual([['https://cdn/messi.png'], []]);
  });
});
