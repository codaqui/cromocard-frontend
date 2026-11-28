import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import type { ListingDetail } from '../../listing-detail.types';
import { LISTING_ID, messiListing, otherListings } from '../../test/listingDetailFixtures';
import { ListingDetailPage } from './ListingDetailPage';

const api = vi.hoisted(() => ({ get: vi.fn(), getPage: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const customer: AuthenticatedUser = { id: 'u1', role: 'CUSTOMER' };
const owner: AuthenticatedUser = { id: 'seller-tiago', role: 'SELLER' };

function renderPage(user: AuthenticatedUser | null = null) {
  return renderWithProviders({
    user,
    initialPath: `/anuncios/${LISTING_ID}`,
    routes: [
      { path: '/anuncios/:id', element: <ListingDetailPage /> },
      { path: '/anuncios/:id/checkout', element: <p>Tela do checkout</p> },
      { path: '/anuncios/:id/favoritar', element: <p>Favoritar em construção</p> },
      { path: '/anuncios/:id/contato', element: <p>Contato em construção</p> },
      { path: '/anuncios/:id/denunciar', element: <p>Denúncia em construção</p> },
    ],
  });
}

function withListing(listing: ListingDetail) {
  api.get.mockResolvedValue(listing);
  api.getPage.mockResolvedValue({
    data: otherListings,
    meta: { page: 1, pageSize: 20, total: otherListings.length, totalPages: 1 },
  });
}

const panel = () => screen.findByRole('region', { name: 'Compra' });

describe('ListingDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    withListing(messiListing);
  });

  it('CA29: mostra o caminho, os selos, o preço, a condição, o vendedor com a cidade e a identificação', async () => {
    renderPage(customer);

    expect(await screen.findByRole('heading', { level: 1, name: 'Lionel Messi' })).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'Início / Marketplace / Lionel Messi / Anúncio de tiago_trocas',
    );
    expect(screen.getByText('Nº 10 • Copa do Mundo 2026')).toBeVisible();
    const purchase = await panel();
    expect(within(purchase).getByText('R$ 1.750')).toBeVisible();
    expect(within(purchase).getByText('Bom')).toBeVisible();
    const seller = screen.getByRole('region', { name: 'Vendedor' });
    expect(within(seller).getByText('São Paulo - SP')).toBeVisible();
    expect(screen.getByText('Português - Brasil', { selector: 'dd' })).toBeVisible();
  });

  it('CA29: lista os outros anúncios da carta sem o próprio, com a cidade do vendedor', async () => {
    renderPage(customer);

    expect(
      await screen.findByRole('heading', { name: 'Outros anúncios desta carta (2)' }),
    ).toBeVisible();
    expect(screen.getByText('Compare com os outros vendedores')).toBeVisible();
    expect(await screen.findByText('Curitiba - PR')).toBeVisible();
    expect(api.getPage).toHaveBeenCalledWith('/cards/card-messi/listings', {
      page: 1,
      pageSize: 20,
      sort: 'price',
      excludeListingId: LISTING_ID,
    });
  });

  it('CA1: o cliente seleciona "Comprar" e vai para o checkout do anúncio', async () => {
    renderPage(customer);

    await userEvent.click(within(await panel()).getByRole('button', { name: 'Comprar' }));

    expect(await screen.findByText('Tela do checkout')).toBeVisible();
  });

  it('CA6: o visitante que seleciona "Comprar" vê "Entre para continuar"', async () => {
    renderPage();

    await userEvent.click(within(await panel()).getByRole('button', { name: 'Comprar' }));

    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
  });

  it('CA7: o anúncio esgotado ou pausado mostra "Indisponível", o aviso e esconde o contato', async () => {
    withListing({ ...messiListing, availability: 'UNAVAILABLE', availableQuantity: 0 });
    renderPage(customer);

    const purchase = await panel();
    expect(within(purchase).getByRole('button', { name: 'Indisponível' })).toBeDisabled();
    expect(within(purchase).queryByRole('button', { name: 'Comprar' })).not.toBeInTheDocument();
    expect(
      within(purchase).getByText(/Este anúncio está esgotado ou pausado pelo vendedor/),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Entrar em contato' })).not.toBeInTheDocument();
  });

  it('CA7: no próprio anúncio, "Comprar", o contato e a denúncia não aparecem', async () => {
    renderPage(owner);

    const purchase = await panel();
    expect(within(purchase).queryByRole('button', { name: 'Comprar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Denunciar anúncio/ })).not.toBeInTheDocument();
  });

  it.each([
    ['Favoritar', 'Favoritar em construção'],
    ['Entrar em contato', 'Contato em construção'],
    ['Denunciar anúncio', 'Denúncia em construção'],
  ])('CA29: "%s" leva à tela em construção da story dele', async (name, page) => {
    renderPage(customer);

    await userEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));

    expect(await screen.findByText(page)).toBeVisible();
  });

  it('CA8: anúncio excluído ou de vendedor inativo mostra "Anúncio não encontrado"', async () => {
    api.get.mockRejectedValue(
      new ApiError({ status: 404, code: 'LISTING_NOT_FOUND', message: 'x' }),
    );
    renderPage(customer);

    expect(await screen.findByRole('heading', { name: 'Anúncio não encontrado' })).toBeVisible();
  });

  it('R25: outra falha mostra o erro de carregamento', async () => {
    api.get.mockRejectedValue(new Error('rede'));
    renderPage(customer);

    expect(await screen.findByText('Não foi possível carregar o anúncio.')).toBeVisible();
  });
});
