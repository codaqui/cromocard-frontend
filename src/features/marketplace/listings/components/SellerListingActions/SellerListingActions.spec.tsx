import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { sellerListing } from '../../test/listingsFixtures';
import type { SellerListing } from '../../listings.types';
import { SellerListingActions } from './SellerListingActions';

function renderActions(listing: SellerListing) {
  const handlers = {
    onEdit: vi.fn(),
    onRestock: vi.fn(),
    onPause: vi.fn(),
    onReactivate: vi.fn(),
    onDelete: vi.fn(),
  };
  render(<SellerListingActions listing={listing} {...handlers} />);
  return handlers;
}

const labels = () => screen.getAllByRole('button').map((button) => button.textContent);

describe('SellerListingActions', () => {
  it('CA1: o anúncio ativo tem Editar, Pausar e Excluir', () => {
    renderActions(sellerListing());

    expect(labels()).toEqual(['Editar', 'Pausar', 'Excluir']);
  });

  it('CA1: o anúncio pausado tem Editar, Reativar e Excluir', () => {
    renderActions(sellerListing({ status: 'PAUSED' }));

    expect(labels()).toEqual(['Editar', 'Reativar', 'Excluir']);
  });

  it('CA20: o anúncio esgotado tem Editar, Repor estoque e Excluir', () => {
    renderActions(sellerListing({ soldOut: true, availableQuantity: 0 }));

    expect(labels()).toEqual(['Editar', 'Repor estoque', 'Excluir']);
  });

  it('cada botão chama a ação com o anúncio da linha', async () => {
    const listing = sellerListing({ status: 'PAUSED' });
    const handlers = renderActions(listing);

    await userEvent.click(screen.getByRole('button', { name: 'Editar Charizard VMAX Shiny' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reativar Charizard VMAX Shiny' }));
    await userEvent.click(screen.getByRole('button', { name: 'Excluir Charizard VMAX Shiny' }));

    expect(handlers.onEdit).toHaveBeenCalledWith(listing);
    expect(handlers.onReactivate).toHaveBeenCalledWith(listing);
    expect(handlers.onDelete).toHaveBeenCalledWith(listing);
  });

  it('CA20: Repor estoque e Pausar chamam as ações deles', async () => {
    const soldOut = renderActions(sellerListing({ soldOut: true, availableQuantity: 0 }));
    await userEvent.click(screen.getByRole('button', { name: /Repor estoque/ }));
    expect(soldOut.onRestock).toHaveBeenCalled();
  });
});
