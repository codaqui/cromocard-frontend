import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { PublicListing } from '@/types/public-listing';

import { ListingResults } from './ListingResults';

const listing: PublicListing = {
  id: 'l1',
  price: '380.00',
  imageUrl: null,
  card: { id: 'c1', name: 'Charizard' },
  category: null,
  album: null,
  condition: null,
  seller: { id: 's1', username: null },
};

describe('ListingResults', () => {
  it('L10: enquanto carrega a próxima página, o botão fica desabilitado em "Carregando…"', () => {
    render(
      <MemoryRouter>
        <ListingResults
          listings={[listing]}
          loadMore={{ hasMore: true, isLoading: true, onLoadMore: vi.fn() }}
          onClearFilters={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Carregando…' })).toBeDisabled();
  });
});
