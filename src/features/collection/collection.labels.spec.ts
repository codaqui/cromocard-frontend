import { describe, expect, it } from 'vitest';

import {
  albumsLabels,
  collectionCardsTabs,
  collectionLabels,
  priceLabelOf,
  statusLabelOf,
  statusTones,
  tabLabelOf,
} from './collection.labels';

const COUNTS = { all: 264, owned: 184, missing: 80, duplicateCards: 28 };

describe('statusLabelOf', () => {
  it('mostra a quantidade só na repetida', () => {
    expect([
      statusLabelOf({ status: 'OWNED', quantity: 1 }),
      statusLabelOf({ status: 'MISSING', quantity: 0 }),
      statusLabelOf({ status: 'DUPLICATE', quantity: 2 }),
    ]).toEqual(['Possuo', 'Faltante', 'Repetida (x2)']);
  });
});

describe('statusTones', () => {
  it('R11: possuo verde, faltante âmbar e repetida azul, como no frame 1122-17812', () => {
    expect(statusTones).toEqual({ OWNED: 'positive', MISSING: 'warning', DUPLICATE: 'info' });
  });
});

describe('tabLabelOf', () => {
  it('cada aba traz a contagem do status', () => {
    expect(collectionCardsTabs.map((tab) => tabLabelOf(tab, COUNTS))).toEqual([
      'Todas (264)',
      'Possuo (184)',
      'Faltantes (80)',
      'Repetidas (28)',
    ]);
  });
});

describe('priceLabelOf', () => {
  it('a faltante mostra o menor anúncio, as outras o preço médio', () => {
    expect([priceLabelOf({ status: 'MISSING' }), priceLabelOf({ status: 'OWNED' })]).toEqual([
      'Menor anúncio',
      'Preço médio',
    ]);
  });
});

describe('collectionLabels', () => {
  it('monta a saudação, o subtítulo e o álbum em destaque', () => {
    expect([
      collectionLabels.greeting('Elisa'),
      collectionLabels.memberSince('out. de 2026'),
      collectionLabels.activeAlbums(4),
      collectionLabels.activeAlbums(1),
      collectionLabels.variation('+14,2%'),
      collectionLabels.featuredAlbum('Copa do Mundo 2026'),
      collectionLabels.featuredProgress(44, 54, '81%'),
    ]).toEqual([
      'Olá, Elisa',
      'Colecionador desde out. de 2026',
      '4 álbuns ativos',
      '1 álbum ativo',
      '+14,2% em 30 dias',
      'Álbum em destaque: Copa do Mundo 2026',
      '44 de 54 cartas • 81% completo',
    ]);
  });
});

describe('albumsLabels', () => {
  it('CCD008 R11: as faltantes e o aviso de poucas cartas concordam com o número', () => {
    expect([albumsLabels.missingCards(1), albumsLabels.missingCards(10)]).toEqual([
      '1 carta restante',
      '10 cartas restantes',
    ]);
    expect([albumsLabels.fewMissing(1), albumsLabels.fewMissing(5)]).toEqual([
      'Apenas 1 carta!',
      'Apenas 5 cartas!',
    ]);
  });
});
