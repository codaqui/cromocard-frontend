import { describe, expect, it } from 'vitest';

import { cardSearchLineOf } from './card-search.labels';
import type { CardSearchResult } from './card-search.types';

const card = (overrides: Partial<CardSearchResult>): CardSearchResult => ({
  id: 'card-1',
  name: 'Kylian Mbappé',
  number: '09',
  variant: 'Refractor',
  frontImageUrl: null,
  album: { id: 'album-2026', title: 'Copa do Mundo 2026' },
  inCollection: null,
  ...overrides,
});

describe('cardSearchLineOf', () => {
  it('CA1: monta "<álbum> • Nº <número> • <variante>"', () => {
    expect(cardSearchLineOf(card({}))).toBe('Copa do Mundo 2026 • Nº 09 • Refractor');
  });

  it('CA9: a carta avulsa mostra "Carta avulsa" e o que falta sai da linha', () => {
    expect(cardSearchLineOf(card({ album: null, number: null, variant: null }))).toBe(
      'Carta avulsa',
    );
    expect(cardSearchLineOf(card({ variant: null }))).toBe('Copa do Mundo 2026 • Nº 09');
  });
});
