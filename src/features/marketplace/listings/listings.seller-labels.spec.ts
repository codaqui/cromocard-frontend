import { describe, expect, it } from 'vitest';

import { SELLER_LISTINGS_TABS, sellerListingStatusOf } from './listings.labels';
import type { SellerListing } from './listings.types';

const counts = { active: 86, paused: 14, soldOut: 3, activeThisWeek: 6 };

const listing = (overrides: Partial<SellerListing>): SellerListing => ({
  id: 'l1',
  status: 'ACTIVE',
  soldOut: false,
  price: '1850.00',
  availableQuantity: 1,
  createdAt: '2026-11-29T12:00:00.000Z',
  card: { id: 'c1', name: 'Charizard', frontImageUrl: null, album: null },
  condition: { id: 'm', name: 'Mint' },
  ...overrides,
});

describe('rótulos de Meus Anúncios', () => {
  it('CA8: cada aba conta os seus anúncios, e Todos soma ativos, pausados e esgotados', () => {
    const labels = SELLER_LISTINGS_TABS.map(
      ({ label, countOf }) => `${label} (${countOf(counts)})`,
    );

    expect(labels).toEqual(['Todos (103)', 'Ativos (86)', 'Pausados (14)', 'Esgotados (3)']);
  });

  it('R5: a aba Ativos vazia usa a mensagem do caso de uso', () => {
    const active = SELLER_LISTINGS_TABS.find(({ id }) => id === 'ACTIVE');

    expect(active?.emptyMessage).toBe('Não existem anúncios ativos no momento.');
  });

  it('R8: mostra Ativo, Esgotado quando ativo sem estoque, e Pausado', () => {
    expect(sellerListingStatusOf(listing({}))).toEqual({ label: 'Ativo', tone: 'positive' });
    expect(sellerListingStatusOf(listing({ soldOut: true, availableQuantity: 0 }))).toEqual({
      label: 'Esgotado',
      tone: 'danger',
    });
    expect(sellerListingStatusOf(listing({ status: 'PAUSED', availableQuantity: 0 }))).toEqual({
      label: 'Pausado',
      tone: 'warning',
    });
  });
});
