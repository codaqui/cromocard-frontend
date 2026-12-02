import { describe, expect, it } from 'vitest';

import {
  ALL_CATEGORIES,
  albumsInCategory,
  categoryTabsOf,
  hasFewMissing,
  isNearlyComplete,
} from './collection.albums';
import type { CollectionAlbum } from './collection.types';

function album(albumId: string, category: CollectionAlbum['category']): CollectionAlbum {
  return {
    albumId,
    title: `Álbum ${albumId}`,
    coverUrl: null,
    publisher: null,
    description: null,
    year: null,
    category,
    totalCards: 10,
    ownedCards: 0,
    missingCards: 10,
    extraCopies: 0,
    progressPercentage: 0,
    estimatedValue: '0.00',
  };
}

const futebol = { id: 'futebol', name: 'Futebol / Esportes' };
const pokemon = { id: 'pokemon', name: 'Pokémon TCG' };
const ALBUMS = [
  album('copa', futebol),
  album('destinos', pokemon),
  album('brasileirao', futebol),
  album('avulso', null),
];

describe('categoryTabsOf', () => {
  it('CA13: uma aba por categoria dos álbuns, na ordem em que aparecem, com a contagem', () => {
    expect(categoryTabsOf(ALBUMS)).toEqual([
      { id: 'futebol', name: 'Futebol / Esportes', count: 2 },
      { id: 'pokemon', name: 'Pokémon TCG', count: 1 },
    ]);
  });

  it('sem álbuns, não há abas de categoria', () => {
    expect(categoryTabsOf([])).toEqual([]);
  });
});

describe('albumsInCategory', () => {
  it('CA13: a aba de categoria mostra só os álbuns dela', () => {
    expect(albumsInCategory(ALBUMS, 'pokemon').map(({ albumId }) => albumId)).toEqual(['destinos']);
  });

  it('CA13: "Todos" volta à lista completa, com o álbum sem categoria', () => {
    expect(albumsInCategory(ALBUMS, ALL_CATEGORIES)).toEqual(ALBUMS);
  });
});

describe('isNearlyComplete', () => {
  it.each([
    [90, true],
    [99.9, true],
    [89.99, false],
    [81.48, false],
    [100, false],
  ])('CA14: com %s%% de progresso, quase completo = %s', (progressPercentage, expected) => {
    expect(isNearlyComplete({ progressPercentage })).toBe(expected);
  });
});

describe('hasFewMissing', () => {
  it.each([
    [5, true],
    [1, true],
    [6, false],
    [0, false],
  ])('CA14: com %s faltantes, "Apenas" = %s', (missingCards, expected) => {
    expect(hasFewMissing({ missingCards })).toBe(expected);
  });
});
