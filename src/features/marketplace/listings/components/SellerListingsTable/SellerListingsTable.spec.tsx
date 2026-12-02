import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SellerListing } from '../../listings.types';
import { SellerListingsTable } from './SellerListingsTable';

const listing = (overrides: Partial<SellerListing>): SellerListing => ({
  id: 'l1',
  status: 'ACTIVE',
  soldOut: false,
  price: '1850.00',
  availableQuantity: 1,
  createdAt: '2026-11-29T12:00:00.000Z',
  card: {
    id: 'c1',
    name: 'Charizard VMAX',
    frontImageUrl: 'https://img.test/charizard.png',
    album: { title: 'Destinos Brilhantes' },
  },
  condition: { id: 'm', name: 'Mint' },
  ...overrides,
});

const rowsOf = () => screen.getAllByRole('row').slice(1);

describe('SellerListingsTable', () => {
  it('R4: mostra a carta com a coleção, a condição, o preço, o estoque e o status', () => {
    render(<SellerListingsTable listings={[listing({})]} emptyMessage="vazio" />);

    const cells = within(rowsOf()[0] as HTMLElement).getAllByRole('cell');
    expect(cells.map((cell) => cell.textContent?.replace(/\s/g, ' '))).toEqual([
      'Charizard VMAXDestinos Brilhantes',
      'Mint',
      'R$ 1.850,00',
      '1',
      'Ativo',
    ]);
  });

  it('R8: marca o anúncio sem estoque como Esgotado e o pausado como Pausado; carta avulsa fica sem coleção', () => {
    render(
      <SellerListingsTable
        listings={[
          listing({ id: 'a', soldOut: true, availableQuantity: 0 }),
          listing({
            id: 'b',
            status: 'PAUSED',
            card: { id: 'c2', name: 'Suicune', frontImageUrl: null, album: null },
          }),
        ]}
        emptyMessage="vazio"
      />,
    );

    const [soldOut, paused] = rowsOf();
    expect(within(soldOut as HTMLElement).getByText('Esgotado')).toBeInTheDocument();
    expect(within(paused as HTMLElement).getByText('Pausado')).toBeInTheDocument();
    expect(within(paused as HTMLElement).getAllByRole('cell')[0]?.textContent).toBe('Suicune');
  });

  it('CA3: sem anúncios, mostra a mensagem recebida', () => {
    render(
      <SellerListingsTable listings={[]} emptyMessage="Não existem anúncios ativos no momento." />,
    );

    expect(screen.getByText('Não existem anúncios ativos no momento.')).toBeInTheDocument();
  });
});
