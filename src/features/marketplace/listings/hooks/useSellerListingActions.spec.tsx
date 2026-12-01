import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { listingsApi } from '../listings.api';
import type { SellerListing } from '../listings.types';
import { MyListingsPage } from '../pages/MyListingsPage/MyListingsPage';
import { conditions, sellerListing, sellerListingDetail } from '../test/listingsFixtures';

vi.mock('../listings.api', () => ({
  listingsApi: {
    listMine: vi.fn(),
    getEligibility: vi.fn(),
    getMine: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    pause: vi.fn(),
    reactivate: vi.fn(),
    listConditions: vi.fn(),
  },
}));
vi.mock('@/lib/http', () => ({ api: { post: vi.fn(() => new Promise(() => {})) } }));

const counts = { active: 1, paused: 1, soldOut: 0, activeThisWeek: 0 };
const active = sellerListing({ id: 'a1' });
const paused = sellerListing({
  id: 'p1',
  status: 'PAUSED',
  card: { id: 'c2', name: 'Lionel Messi', frontImageUrl: null, album: null },
});

const pageOf = (items: SellerListing[]) => ({
  data: items,
  meta: { page: 1, pageSize: 20, total: items.length, totalPages: 1, counts },
});

const API_ERRORS = {
  LISTING_HAS_PENDING_ORDER:
    'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
  LISTING_HAS_OPEN_ORDERS: 'Este anúncio tem pedidos em andamento e não pode ser excluído',
  ACCOUNT_RESTRICTED: 'Não foi possível reativar: sua conta está com restrição',
} as const;
const apiError = (code: keyof typeof API_ERRORS) =>
  new ApiError({ status: 422, code, message: API_ERRORS[code] });

async function renderPage() {
  renderWithProviders({
    initialPath: '/vendedor/anuncios',
    routes: [{ path: '/vendedor/anuncios', element: <MyListingsPage /> }],
  });
  await screen.findByRole('heading', { name: 'Meus Anúncios' });
}

const click = (name: RegExp | string) => userEvent.click(screen.getByRole('button', { name }));

describe('ações de "Meus anúncios"', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingsApi.listMine).mockResolvedValue(pageOf([active, paused]));
    vi.mocked(listingsApi.getMine).mockResolvedValue(sellerListingDetail({ id: 'a1' }));
    vi.mocked(listingsApi.listConditions).mockResolvedValue(conditions);
  });

  it('CA1: cada linha mostra as ações do status dela', async () => {
    await renderPage();

    expect(screen.getByRole('columnheader', { name: 'Ações' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pausar Charizard VMAX Shiny' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reativar Lionel Messi' })).toBeInTheDocument();
  });

  it('CA6: confirmar a pausa mostra "Anúncio pausado" e recarrega a lista', async () => {
    vi.mocked(listingsApi.pause).mockResolvedValue({ ...active, status: 'PAUSED' });
    await renderPage();

    await click('Pausar Charizard VMAX Shiny');
    await click(/^Pausar anúncio$/);

    expect(await screen.findByText('Anúncio pausado')).toBeInTheDocument();
    expect(vi.mocked(listingsApi.pause).mock.calls[0]?.[0]).toBe('a1');
    await waitFor(() => expect(listingsApi.listMine).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('CA7: a pausa bloqueada mantém a caixa aberta com o alerta', async () => {
    vi.mocked(listingsApi.pause).mockRejectedValue(
      apiError(
        'LISTING_HAS_PENDING_ORDER',
        'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
      ),
    );
    await renderPage();

    await click('Pausar Charizard VMAX Shiny');
    await click(/^Pausar anúncio$/);

    const dialog = screen.getByRole('alertdialog');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
    );
  });

  it('CA8: reativa direto, sem caixa, e mostra "Anúncio reativado"', async () => {
    vi.mocked(listingsApi.reactivate).mockResolvedValue({ ...paused, status: 'ACTIVE' });
    await renderPage();

    await click('Reativar Lionel Messi');

    expect(await screen.findByText('Anúncio reativado')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('R13: dois cliques em "Reativar" durante o envio fazem uma requisição só', async () => {
    vi.mocked(listingsApi.reactivate).mockReturnValue(new Promise(() => undefined));
    await renderPage();

    await click('Reativar Lionel Messi');
    await click('Reativar Lionel Messi');

    expect(listingsApi.reactivate).toHaveBeenCalledTimes(1);
  });

  it('CA9: a conta com restrição mostra o erro da reativação', async () => {
    vi.mocked(listingsApi.reactivate).mockRejectedValue(apiError('ACCOUNT_RESTRICTED'));
    await renderPage();

    await click('Reativar Lionel Messi');

    expect(
      await screen.findByText('Não foi possível reativar: sua conta está com restrição'),
    ).toBeInTheDocument();
  });

  it('CA4: confirmar a exclusão mostra "Anúncio excluído"', async () => {
    vi.mocked(listingsApi.remove).mockResolvedValue(undefined);
    await renderPage();

    await click('Excluir Lionel Messi');
    await userEvent.click(screen.getByLabelText('Entendo que esta ação não pode ser desfeita'));
    await click(/Excluir definitivamente/);

    expect(await screen.findByText('Anúncio excluído')).toBeInTheDocument();
    expect(vi.mocked(listingsApi.remove).mock.calls[0]?.[0]).toBe('p1');
  });

  it('CA19: a exclusão bloqueada mostra o texto de pedidos em andamento', async () => {
    vi.mocked(listingsApi.remove).mockRejectedValue(
      apiError(
        'LISTING_HAS_OPEN_ORDERS',
        'Este anúncio tem pedidos em andamento e não pode ser excluído',
      ),
    );
    await renderPage();

    await click('Excluir Lionel Messi');
    await userEvent.click(screen.getByLabelText('Entendo que esta ação não pode ser desfeita'));
    await click(/Excluir definitivamente/);

    expect(
      await screen.findByText('Este anúncio tem pedidos em andamento e não pode ser excluído'),
    ).toBeInTheDocument();
  });

  it('CA2: salvar a edição fecha o modal e mostra "Anúncio atualizado"', async () => {
    vi.mocked(listingsApi.update).mockResolvedValue(sellerListingDetail({ id: 'a1' }));
    await renderPage();

    await click('Editar Charizard VMAX Shiny');
    await screen.findByLabelText('Preço de Venda (R$)');
    await click('Salvar Alterações');

    expect(await screen.findByText('Anúncio atualizado')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('R3: reabrir o editar carrega de novo os dados atuais do anúncio', async () => {
    await renderPage();
    await click('Editar Charizard VMAX Shiny');
    await screen.findByLabelText('Preço de Venda (R$)');
    await click('Descartar');
    vi.mocked(listingsApi.getMine).mockResolvedValue(
      sellerListingDetail({ id: 'a1', availableQuantity: 7 }),
    );

    await click('Editar Charizard VMAX Shiny');

    expect(await screen.findByLabelText('Quantidade Disponível')).toHaveValue('7');
  });

  it('CA24: cancelar a pausa fecha a caixa sem chamar a API', async () => {
    await renderPage();

    await click('Pausar Charizard VMAX Shiny');
    await click('Cancelar');

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(listingsApi.pause).not.toHaveBeenCalled();
  });

  it('CA20: "Repor estoque" abre o editar com o foco na quantidade', async () => {
    const soldOut = sellerListing({ id: 's1', soldOut: true, availableQuantity: 0 });
    vi.mocked(listingsApi.listMine).mockResolvedValue(pageOf([soldOut]));
    vi.mocked(listingsApi.getMine).mockResolvedValue(
      sellerListingDetail({ id: 's1', availableQuantity: 0 }),
    );
    await renderPage();

    await click('Repor estoque Charizard VMAX Shiny');

    await waitFor(() => expect(screen.getByLabelText('Quantidade Disponível')).toHaveFocus());
  });

  it('fechar o aviso tira a mensagem da tela', async () => {
    vi.mocked(listingsApi.reactivate).mockResolvedValue({ ...paused, status: 'ACTIVE' });
    await renderPage();
    await click('Reativar Lionel Messi');
    await screen.findByText('Anúncio reativado');

    await click('Fechar aviso');

    expect(screen.queryByText('Anúncio reativado')).not.toBeInTheDocument();
  });
});
