import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { notificationsApi } from '../../notifications.api';
import { countsOf, pageOf } from '../../notifications.fixtures';
import { favoritesApi } from '../../favorites/favorites.api';
import type { FavoriteCard } from '../../favorites/favorites.types';
import { FavoritesPage } from './FavoritesPage';

vi.mock('../../favorites/favorites.api', () => ({
  favoritesApi: { list: vi.fn(), summary: vi.fn(), remove: vi.fn() },
}));
vi.mock('../../notifications.api', () => ({ notificationsApi: { list: vi.fn() } }));

const api = vi.mocked(favoritesApi);

const favorite = (id: string, name: string, price: string | null): FavoriteCard => ({
  id: `fav-${id}`,
  favoritedAt: '2026-11-28T12:00:00.000Z',
  card: {
    id,
    name,
    number: '10',
    frontImageUrl: `https://cdn/${id}.png`,
    album: { id: 'a1', title: 'Copa do Mundo 2026' },
  },
  lowestListingPrice: price,
});

const charizard = favorite('charizard', 'Charizard VMAX', '1790.00');
const neymar = favorite('neymar', 'Neymar Jr', '720.00');
const messi = favorite('messi', 'Lionel Messi', null);

const PAGE_SIZE = 20;

function withFavorites(items: FavoriteCard[]) {
  api.list.mockImplementation((_target, q, page) => {
    const found = items.filter(({ card }) => card.name.toLowerCase().includes(q.toLowerCase()));
    return Promise.resolve({
      data: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      meta: {
        page,
        pageSize: PAGE_SIZE,
        total: found.length,
        totalPages: Math.ceil(found.length / PAGE_SIZE),
      },
    });
  });
  api.summary.mockResolvedValue({ cards: items.length, albums: 0, groups: 0, total: items.length });
}

function renderPage() {
  return renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: '/favoritos',
    routes: [
      { path: '/favoritos', element: <FavoritesPage /> },
      { path: '/favoritos/albuns', element: <p>Aba Álbuns</p> },
      { path: '/cartas/:id', element: <p>Perfil da carta</p> },
      { path: '/pesquisar', element: <p>Marketplace</p> },
    ],
  });
}

const grid = () => screen.findByRole('list', { name: 'Cartas' });
const namesIn = async () =>
  within(await grid())
    .getAllByRole('listitem')
    .map((item) => within(item).getAllByRole('link')[0]?.textContent);

describe('FavoritesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    withFavorites([charizard, neymar, messi]);
    api.remove.mockResolvedValue();
    vi.mocked(notificationsApi.list).mockResolvedValue(pageOf([], countsOf({ UNREAD: 5 })));
  });

  it('CA6: lista as cartas na ordem da API, com coleção, número e o menor preço ou "Sem anúncios"', async () => {
    renderPage();

    expect(await namesIn()).toEqual(['Charizard VMAX', 'Neymar Jr', 'Lionel Messi']);
    const first = within(await grid()).getAllByRole('listitem')[0] as HTMLElement;
    expect(within(first).getByText('Copa do Mundo 2026 • Nº 10')).toBeVisible();
    expect(within(first).getByText(/^R\$\s1\.790,00$/)).toBeVisible();
    expect(within(first).getByRole('link', { name: 'Comprar' })).toHaveAttribute(
      'href',
      '/cartas/charizard#anuncios',
    );
    const last = within(await grid()).getAllByRole('listitem')[2] as HTMLElement;
    expect(within(last).getByText('Sem anúncios')).toBeVisible();
    expect(within(last).queryByRole('link', { name: 'Comprar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });

  it('CA16: "Carregar mais" traz as próximas 20 cartas e some na última página', async () => {
    const many = Array.from({ length: 21 }, (_, index) =>
      favorite(`c${index + 1}`, `Carta ${index + 1}`, null),
    );
    withFavorites(many);
    renderPage();

    expect(await namesIn()).toHaveLength(20);
    expect(screen.queryByRole('link', { name: 'Carta 21' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));

    expect(await screen.findByRole('link', { name: 'Carta 21' })).toBeVisible();
    expect(await namesIn()).toHaveLength(21);
    expect(api.list).toHaveBeenLastCalledWith('cards', '', 2);
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });

  it('CA6: o nome abre o perfil da carta', async () => {
    const router = renderPage();

    await userEvent.click(await screen.findByRole('link', { name: 'Neymar Jr' }));

    expect(router.state.location.pathname).toBe('/cartas/neymar');
  });

  it('CA2: o ♥ remove a carta dos favoritos e confirma', async () => {
    let finishRemoval = () => undefined as void;
    api.remove.mockReturnValue(new Promise<void>((resolve) => (finishRemoval = resolve)));
    renderPage();
    await grid();
    withFavorites([charizard, messi]);

    await userEvent.click(screen.getByRole('button', { name: 'Remover Neymar Jr dos favoritos' }));

    expect(screen.getByRole('button', { name: 'Remover Neymar Jr dos favoritos' })).toBeDisabled();
    finishRemoval();
    expect(api.remove).toHaveBeenCalledWith('cards', 'neymar');
    expect(await screen.findByText('Carta removida dos favoritos.')).toBeVisible();
    expect(await screen.findByText('Cartas (2)')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Neymar Jr' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText('Carta removida dos favoritos.')).not.toBeInTheDocument();
  });

  it('avisa quando a remoção falha', async () => {
    api.remove.mockRejectedValue(new Error('falhou'));
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Remover Neymar Jr dos favoritos' }),
    );

    expect(
      await screen.findByText('Não foi possível atualizar os favoritos. Tente de novo.'),
    ).toBeVisible();
  });

  it('CA12: mostra a contagem das abas com Cartas ativa, os Itens Salvos e leva à aba Álbuns', async () => {
    const router = renderPage();

    expect(await screen.findByText('Cartas (3)')).toBeVisible();
    expect(screen.getByText('Álbuns (0)')).toBeVisible();
    expect(screen.getByText('Grupos (0)')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Cartas (3)' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Álbuns (0)' })).not.toHaveAttribute('aria-current');
    expect(await screen.findByText('3 Itens Salvos')).toBeVisible();
    expect(await screen.findByText('5 Não Lidas')).toBeVisible();
    expect(screen.getByRole('link', { name: /Meus Favoritos/ })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.click(screen.getByRole('link', { name: 'Álbuns (0)' }));

    expect(router.state.location.pathname).toBe('/favoritos/albuns');
  });

  it('CA13: a busca filtra pelo nome e avisa quando nenhuma carta corresponde', async () => {
    renderPage();
    await grid();

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar nos favoritos...' }),
      'messi',
    );

    await waitFor(async () => expect(await namesIn()).toEqual(['Lionel Messi']));
    expect(api.list).toHaveBeenLastCalledWith('cards', 'messi', 1);
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'pelé');

    expect(await screen.findByText('Nenhuma carta favoritada encontrada.')).toBeVisible();
  });

  it('enquanto a busca carrega, mantém as cartas na tela em vez do carregamento', async () => {
    renderPage();
    expect(await namesIn()).toEqual(['Charizard VMAX', 'Neymar Jr', 'Lionel Messi']);
    api.list.mockReturnValue(new Promise(() => undefined));

    await userEvent.type(screen.getByRole('searchbox'), 'messi');

    await waitFor(() => expect(api.list).toHaveBeenLastCalledWith('cards', 'messi', 1));
    expect(await namesIn()).toEqual(['Charizard VMAX', 'Neymar Jr', 'Lionel Messi']);
    expect(screen.queryByText('Carregando seus favoritos…')).not.toBeInTheDocument();
  });

  it('CA14: sem favoritos, mostra o vazio com o link para o Marketplace', async () => {
    withFavorites([]);
    const router = renderPage();

    expect(await screen.findByText('Você ainda não favoritou nenhuma carta.')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Explorar o Marketplace' }));

    expect(router.state.location.pathname).toBe('/pesquisar');
  });

  it('CA7: mostra o carregamento e, se a busca falhar, o aviso de erro', async () => {
    api.list.mockReturnValueOnce(new Promise(() => undefined));
    renderPage();
    expect(await screen.findByText('Carregando seus favoritos…')).toBeVisible();
  });

  it('CA7: avisa quando a lista não carrega', async () => {
    api.list.mockRejectedValue(new Error('fora do ar'));
    renderPage();

    expect(await screen.findByText('Não foi possível carregar seus favoritos.')).toBeVisible();
  });
});
