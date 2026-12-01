import { describe, expect, it } from 'vitest';

import {
  ALL_CATEGORIES,
  albumsInCategory,
  albumsMatching,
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

describe('albumsMatching (CCD009)', () => {
  const titled = (albumId: string, title: string, year: number | null): CollectionAlbum => ({
    ...album(albumId, null),
    title,
    year,
  });
  const COLLECTION = [
    titled('copa', 'Copa do Mundo 2026', 2026),
    titled('destinos', 'Destinos Brilhantes', 2024),
    titled('pokemon', 'Pokémon Espada', 2026),
    titled('legend', 'Legend of Blue Eyes', 2002),
    titled('sem-ano', 'Álbum Avulso', null),
  ];
  const idsMatching = (text: string) => albumsMatching(COLLECTION, text).map((a) => a.albumId);

  it('CA1: um trecho do nome, sem diferenciar maiúsculas, acha só o álbum que o contém', () => {
    expect(idsMatching('cop')).toEqual(['copa']);
    expect(idsMatching('BRILH')).toEqual(['destinos']);
  });

  it('CA9: sem diferenciar acentos, nos dois sentidos', () => {
    expect(idsMatching('pokemon')).toEqual(['pokemon']);
    expect(idsMatching('álbum')).toEqual(['sem-ano']);
    expect(idsMatching('album')).toEqual(['sem-ano']);
  });

  it('CA2 e CA9: o ano de 4 dígitos acha os álbuns daquele ano', () => {
    expect(idsMatching('2002')).toEqual(['legend']);
    expect(idsMatching('2026')).toEqual(['copa', 'pokemon']);
  });

  it('R3: o ano precisa ser exato; um trecho do ano não acha pelo ano', () => {
    expect(idsMatching('202')).toEqual(['copa']);
    expect(idsMatching('2024')).toEqual(['destinos']);
  });

  it('R3: só o texto com exatamente 4 dígitos vale como ano', () => {
    expect(idsMatching('02026')).toEqual([]);
    expect(idsMatching('2026.0')).toEqual([]);
  });

  it('CA3: texto vazio ou só com espaços devolve a lista inteira', () => {
    expect(albumsMatching(COLLECTION, '')).toBe(COLLECTION);
    expect(albumsMatching(COLLECTION, '   ')).toBe(COLLECTION);
  });

  it('R3: ignora os espaços nas pontas do texto', () => {
    expect(idsMatching('  espada ')).toEqual(['pokemon']);
  });

  it('CA10: texto que não combina com nenhum álbum devolve a lista vazia', () => {
    expect(idsMatching('xyz')).toEqual([]);
  });
});
