import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { preloadLazyRoutes } from '@/test/preloadLazyRoutes';
import { renderWithProviders } from '@/test/renderWithProviders';

import { favoritesApi } from '../../favorites/favorites.api';
import { aFavoriteAlbum } from '../../favorites/favorites.fixtures';
import type { FavoriteAlbum } from '../../favorites/favorites.types';
import { notificationsApi } from '../../notifications.api';
import { countsOf, pageOf } from '../../notifications.fixtures';
import { notificationsRoutes } from '../../notifications.routes';

vi.mock('../../favorites/favorites.api', () => ({
  favoritesApi: { list: vi.fn(), summary: vi.fn(), remove: vi.fn(), add: vi.fn() },
}));
vi.mock('../../notifications.api', () => ({ notificationsApi: { list: vi.fn() } }));

const api = vi.mocked(favoritesApi);
const PAGE_SIZE = 20;

const copa = aFavoriteAlbum('copa', 'Copa do Mundo 2026', {
  ownedCards: 412,
  totalCards: 680,
  percentage: 61,
});
const destinos = aFavoriteAlbum('destinos', 'Destinos Brilhantes');

let saved: FavoriteAlbum[] = [];

function withAlbums(items: FavoriteAlbum[]) {
  saved = items;
  api.list.mockImplementation((_target, q, page) => {
    const found = saved.filter(({ album }) => album.title.toLowerCase().includes(q.toLowerCase()));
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
  api.summary.mockImplementation(() =>
    Promise.resolve({ cards: 3, albums: saved.length, groups: 0, total: 3 + saved.length }),
  );
}

function renderPage() {
  return renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: '/favoritos/albuns',
    routes: [
      ...notificationsRoutes,
      { path: '/catalogo/albuns/:id', element: <p>Página do álbum</p> },
      { path: '/albuns/:albumId', element: <p>Álbum na coleção</p> },
      { path: '/pesquisar', element: <p>Pesquisar</p> },
    ],
  });
}

const grid = () => screen.findByRole('list', { name: 'Álbuns' });
const titlesIn = async () =>
  within(await grid())
    .getAllByRole('listitem')
    .map((item) => within(item).getAllByRole('paragraph')[0]?.textContent);
const removeButton = (title: string) =>
  screen.findByRole('button', { name: `Remover ${title} dos favoritos` });

describe('FavoriteAlbumsPage', () => {
  beforeAll(() => preloadLazyRoutes(notificationsRoutes));

  beforeEach(() => {
    vi.clearAllMocks();
    withAlbums([copa, destinos]);
    api.remove.mockImplementation((_target, id) => {
      saved = saved.filter(({ album }) => album.id !== id);
      return Promise.resolve();
    });
    api.add.mockImplementation((_target, id) => {
      saved = [copa, destinos].filter(
        (favorite) => favorite.album.id === id || saved.includes(favorite),
      );
      return Promise.resolve({ favorited: true });
    });
    vi.mocked(notificationsApi.list).mockResolvedValue(pageOf([], countsOf({ UNREAD: 5 })));
  });

  it('CA6: lista os álbuns na ordem da API e cada um abre a página do álbum', async () => {
    const router = renderPage();

    expect(await titlesIn()).toEqual(['Copa do Mundo 2026', 'Destinos Brilhantes']);
    const second = within(await grid()).getAllByRole('listitem')[1] as HTMLElement;
    await userEvent.click(within(second).getByRole('link', { name: 'Abrir álbum' }));

    expect(router.state.location.pathname).toBe('/catalogo/albuns/destinos');
  });

  it('CA6: com o álbum na coleção, mostra o progresso e "Faltantes" leva ao detalhe da coleção', async () => {
    const router = renderPage();

    const first = within(await grid()).getAllByRole('listitem')[0] as HTMLElement;
    expect(within(first).getByText('412 / 680 cartas')).toBeVisible();
    expect(within(first).getByText('61%')).toBeVisible();
    await userEvent.click(within(first).getByRole('link', { name: 'Faltantes' }));

    expect(router.state.location.pathname).toBe('/albuns/copa');
  });

  it('CA11: mostra as abas com a contagem, Álbuns ativa, e volta para Cartas', async () => {
    const router = renderPage();

    expect(await screen.findByRole('link', { name: 'Álbuns (2)' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Cartas (3)' })).not.toHaveAttribute('aria-current');
    expect(await screen.findByText('5 Itens Salvos')).toBeVisible();
    expect(screen.getByText('Recentes')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Cartas (3)' }));

    expect(router.state.location.pathname).toBe('/favoritos');
  });

  it('CA10: o ♥ remove o álbum, avisa com "Desfazer" e o "Desfazer" o traz de volta', async () => {
    renderPage();

    await userEvent.click(await removeButton('Copa do Mundo 2026'));

    expect(api.remove).toHaveBeenCalledWith('albums', 'copa');
    expect(
      await screen.findByText('Álbum “Copa do Mundo 2026” removido dos favoritos'),
    ).toBeVisible();
    await waitFor(async () => expect(await titlesIn()).toEqual(['Destinos Brilhantes']));
    expect(await screen.findByRole('link', { name: 'Álbuns (1)' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }));

    expect(api.add).toHaveBeenCalledWith('albums', 'copa');
    expect(screen.queryByText(/removido dos favoritos/)).not.toBeInTheDocument();
    await waitFor(async () =>
      expect(await titlesIn()).toEqual(['Copa do Mundo 2026', 'Destinos Brilhantes']),
    );
  });

  it('avisa quando a remoção falha', async () => {
    api.remove.mockRejectedValue(new Error('fora do ar'));
    renderPage();

    await userEvent.click(await removeButton('Destinos Brilhantes'));

    expect(
      await screen.findByText('Não foi possível atualizar os favoritos. Tente de novo.'),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
  });

  it('CA12: a busca filtra pelo título e avisa quando nenhum álbum corresponde', async () => {
    renderPage();
    await grid();

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar nos favoritos...' }),
      'copa',
    );

    await waitFor(async () => expect(await titlesIn()).toEqual(['Copa do Mundo 2026']));
    expect(api.list).toHaveBeenLastCalledWith('albums', 'copa', 1);
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'euro');

    expect(await screen.findByText('Nenhum álbum favoritado corresponde à busca.')).toBeVisible();
  });

  it('CA13: sem álbuns favoritados, mostra o vazio com o link para Pesquisar', async () => {
    withAlbums([]);
    const router = renderPage();

    expect(await screen.findByText('Você ainda não favoritou nenhum álbum.')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Buscar álbuns' }));

    expect(router.state.location.pathname).toBe('/pesquisar');
  });

  it('CA14: "Carregar mais" traz os próximos 20 álbuns e some na última página', async () => {
    withAlbums(
      Array.from({ length: 21 }, (_, index) =>
        aFavoriteAlbum(`a${index + 1}`, `Álbum ${index + 1}`),
      ),
    );
    renderPage();

    expect(await titlesIn()).toHaveLength(20);
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));

    expect(await screen.findByText('Álbum 21')).toBeVisible();
    expect(api.list).toHaveBeenLastCalledWith('albums', '', 2);
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });

  it('CA7: mostra o carregamento enquanto a lista não responde', async () => {
    api.list.mockReturnValue(new Promise(() => undefined));
    renderPage();

    expect(await screen.findByText('Carregando seus favoritos…')).toBeVisible();
  });

  it('CA7: avisa quando a lista não carrega', async () => {
    api.list.mockRejectedValue(new Error('fora do ar'));
    renderPage();

    expect(await screen.findByText('Não foi possível carregar seus favoritos.')).toBeVisible();
  });
});
