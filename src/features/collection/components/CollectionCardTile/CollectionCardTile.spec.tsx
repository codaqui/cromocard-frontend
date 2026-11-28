import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { CollectionCardItem } from '../../collection.types';
import { CollectionCardTile } from './CollectionCardTile';

function card(overrides: Partial<CollectionCardItem> = {}): CollectionCardItem {
  return {
    cardId: 'card-1',
    name: 'Lionel Messi',
    frontImageUrl: 'https://cdn/messi.png',
    album: { id: 'album-1', title: 'Copa 2026' },
    category: { id: 'cat-1', name: 'Futebol' },
    status: 'OWNED',
    quantity: 1,
    averagePrice: '2100.00',
    lowestListingPrice: null,
    ...overrides,
  };
}

function renderTile(item: CollectionCardItem, canAnnounce = false) {
  render(
    <MemoryRouter>
      <CollectionCardTile card={item} canAnnounce={canAnnounce} />
    </MemoryRouter>,
  );
}

describe('CollectionCardTile', () => {
  it('R8: a possuída mostra categoria, álbum, selo, preço médio e "Ver carta"', () => {
    renderTile(card());

    expect(screen.getByText('Futebol • Copa 2026')).toBeInTheDocument();
    expect(screen.getByText('Possuo')).toBeInTheDocument();
    expect(screen.getByText('Preço médio')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s2\.100/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver carta' })).toHaveAttribute(
      'href',
      '/cartas/card-1',
    );
  });

  it('CA4: a faltante sem anúncio mostra "Menor anúncio" "—" e leva aos anúncios da carta', () => {
    renderTile(card({ status: 'MISSING', quantity: 0, averagePrice: '10.00', category: null }));

    expect(screen.getByText('Copa 2026')).toBeInTheDocument();
    expect(screen.getByText('Menor anúncio')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comprar no marketplace' })).toHaveAttribute(
      'href',
      '/cartas/card-1#anuncios',
    );
  });

  it('R14: o vendedor anuncia a repetida; o cliente vê "Ver carta"', () => {
    renderTile(card({ status: 'DUPLICATE', quantity: 2 }), true);

    expect(screen.getByText('Repetida (x2)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Anunciar repetida' })).toHaveAttribute(
      'href',
      '/cartas/card-1#anuncios',
    );
  });

  it('R14: o cliente com repetida vê "Ver carta", sem anunciar', () => {
    renderTile(card({ status: 'DUPLICATE', quantity: 3, frontImageUrl: null }));

    expect(screen.queryByRole('link', { name: 'Anunciar repetida' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver carta' })).toBeInTheDocument();
  });
});
