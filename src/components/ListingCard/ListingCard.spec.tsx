import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { PublicListing } from '@/types/public-listing';
import { ListingCard } from './ListingCard';

const listing: PublicListing = {
  id: 'listing-1',
  price: '380.00',
  imageUrl: 'https://cdn/charizard.png',
  card: { id: 'card-1', name: 'Charizard VMAX Shiny' },
  category: { id: 'cat-1', name: 'Pokémon' },
  album: { id: 'album-1', title: 'Espada & Escudo' },
  condition: { id: 'cond-1', name: 'Near Mint' },
  seller: { id: 'seller-1', username: 'rodrigo_slabs' },
};

function renderCard(overrides: Partial<PublicListing> = {}, showSeller?: boolean) {
  render(
    <MemoryRouter>
      <ListingCard listing={{ ...listing, ...overrides }} showSeller={showSeller} />
    </MemoryRouter>,
  );
}

describe('ListingCard', () => {
  it('CA7: leva ao detalhe do anúncio', () => {
    renderCard();

    expect(screen.getByRole('link')).toHaveAttribute('href', '/anuncios/listing-1');
  });

  it('R4: mostra categoria e coleção, nome, condição, preço e vendedor', () => {
    renderCard();

    expect(screen.getByText('Pokémon • Espada & Escudo')).toBeInTheDocument();
    expect(screen.getByText('Charizard VMAX Shiny')).toBeInTheDocument();
    expect(screen.getByText('Near Mint')).toBeInTheDocument();
    expect(screen.getByText('Preço')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s380,00/)).toBeInTheDocument();
    expect(screen.getByText('@rodrigo_slabs')).toBeInTheDocument();
  });

  it('CA18: de vendedor sem nome de usuário, mostra o cartão sem o @ e com os demais dados', () => {
    renderCard({ seller: { id: 'seller-1', username: null } });

    expect(screen.queryByText(/^@/)).not.toBeInTheDocument();
    expect(screen.getByText('Charizard VMAX Shiny')).toBeInTheDocument();
    expect(screen.getByText('Near Mint')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s380,00/)).toBeInTheDocument();
  });

  it('R4: sem condição nem nome de usuário, omite os dois', () => {
    renderCard({ condition: null, seller: { id: 'seller-1', username: null } });

    expect(screen.queryByText('Near Mint')).not.toBeInTheDocument();
    expect(screen.queryByText(/^@/)).not.toBeInTheDocument();
  });

  it('CCD080 CA5: no perfil do vendedor, o cartão não repete o @', () => {
    renderCard({}, false);

    expect(screen.queryByText('@rodrigo_slabs')).not.toBeInTheDocument();
    expect(screen.getByText('Charizard VMAX Shiny')).toBeInTheDocument();
  });
});
