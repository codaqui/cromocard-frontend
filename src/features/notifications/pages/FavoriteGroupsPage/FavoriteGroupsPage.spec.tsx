import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { preloadLazyRoutes } from '@/test/preloadLazyRoutes';
import { renderWithProviders } from '@/test/renderWithProviders';

import { favoritesApi } from '../../favorites/favorites.api';
import { aFavoriteGroup } from '../../favorites/favorites.fixtures';
import type { FavoriteGroup } from '../../favorites/favorites.types';
import { notificationsApi } from '../../notifications.api';
import { countsOf, pageOf } from '../../notifications.fixtures';
import { notificationsRoutes } from '../../notifications.routes';

vi.mock('../../favorites/favorites.api', () => ({
  favoritesApi: { list: vi.fn(), summary: vi.fn(), remove: vi.fn() },
}));
vi.mock('../../notifications.api', () => ({ notificationsApi: { list: vi.fn() } }));

const api = vi.mocked(favoritesApi);
const PAGE_SIZE = 20;
const SAVED_CARDS = 2;

const copa = aFavoriteGroup('copa', 'Trocas da Copa 2026', { memberCount: 58 });
const pokemon = aFavoriteGroup('pokemon', 'Mestres Pokémon', { memberCount: 142, muted: true });
const magic = aFavoriteGroup('magic', 'Veteranos do Magic', { memberCount: 1 });

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

let saved: FavoriteGroup[] = [];

function withGroups(items: FavoriteGroup[]) {
  saved = items;
  api.list.mockImplementation((_target, q, page) => {
    const found = saved.filter(({ group }) => plain(group.name).includes(plain(q)));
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
    Promise.resolve({
      cards: SAVED_CARDS,
      albums: 0,
      groups: saved.length,
      total: SAVED_CARDS + saved.length,
    }),
  );
}

/** Comunidades e a página do grupo (CCD039) têm a própria suíte; aqui basta saber que os links chegam nelas. */
const communityStubs = [
  { path: paths.communities, element: <h1>Comunidades</h1> },
  { path: paths.group, element: <h1>Página do grupo</h1> },
];

function renderPage() {
  return renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: '/favoritos/grupos',
    routes: [...notificationsRoutes, ...communityStubs],
  });
}

const list = () => screen.findByRole('list', { name: 'Grupos' });
const namesIn = async () =>
  within(await list())
    .getAllByRole('listitem')
    .map((item) => within(item).getAllByRole('link')[0]?.textContent);
const removeButton = (name: string) =>
  screen.findByRole('button', { name: `Remover ${name} dos favoritos` });

describe('FavoriteGroupsPage', () => {
  beforeAll(() => preloadLazyRoutes(notificationsRoutes));

  beforeEach(() => {
    vi.clearAllMocks();
    withGroups([copa, pokemon, magic]);
    api.remove.mockImplementation((_target, id) => {
      saved = saved.filter(({ group }) => group.id !== id);
      return Promise.resolve();
    });
    vi.mocked(notificationsApi.list).mockResolvedValue(pageOf([], countsOf({ UNREAD: 5 })));
  });

  it('CA6: lista os grupos na ordem da API e "Abrir chat" abre a página do grupo', async () => {
    const router = renderPage();

    expect(await namesIn()).toEqual([
      'Trocas da Copa 2026',
      'Mestres Pokémon',
      'Veteranos do Magic',
    ]);
    expect(api.list).toHaveBeenCalledWith('groups', '', 1);
    const second = within(await list()).getAllByRole('listitem')[1] as HTMLElement;
    await userEvent.click(within(second).getByRole('link', { name: 'Abrir chat' }));

    expect(router.state.location.pathname).toBe('/comunidades/pokemon');
    expect(await screen.findByRole('heading', { name: 'Página do grupo' })).toBeVisible();
  });

  it('CA12: mostra "Grupos (3)" ativa, "5 Itens Salvos" e volta para Álbuns', async () => {
    const router = renderPage();

    expect(await screen.findByRole('link', { name: 'Grupos (3)' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Cartas (2)' })).not.toHaveAttribute('aria-current');
    expect(await screen.findByText('5 Itens Salvos')).toBeVisible();
    expect(screen.getByText('Recentes')).toBeVisible();
    expect(screen.queryByText('Em construção')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Álbuns (0)' }));

    expect(router.state.location.pathname).toBe('/favoritos/albuns');
  });

  it('CA2: o ♥ remove o grupo, avisa "Grupo removido dos favoritos." sem "Desfazer" e atualiza a contagem', async () => {
    renderPage();

    await userEvent.click(await removeButton('Mestres Pokémon'));

    expect(api.remove).toHaveBeenCalledWith('groups', 'pokemon');
    expect(await screen.findByText('Grupo removido dos favoritos.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
    await waitFor(async () =>
      expect(await namesIn()).toEqual(['Trocas da Copa 2026', 'Veteranos do Magic']),
    );
    expect(await screen.findByRole('link', { name: 'Grupos (2)' })).toBeVisible();
    expect(await screen.findByText('4 Itens Salvos')).toBeVisible();
  });

  it('avisa quando a remoção falha e mantém o grupo na lista', async () => {
    api.remove.mockRejectedValue(new Error('fora do ar'));
    renderPage();

    await userEvent.click(await removeButton('Veteranos do Magic'));

    expect(
      await screen.findByText('Não foi possível atualizar os favoritos. Tente de novo.'),
    ).toBeVisible();
    expect(await namesIn()).toContain('Veteranos do Magic');
  });

  it('CA13: "pokemon" acha "Mestres Pokémon" e um nome fora dos favoritos mostra o aviso', async () => {
    renderPage();
    await list();

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar nos favoritos...' }),
      'pokemon',
    );

    await waitFor(async () => expect(await namesIn()).toEqual(['Mestres Pokémon']));
    expect(api.list).toHaveBeenLastCalledWith('groups', 'pokemon', 1);
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'yugioh');

    expect(await screen.findByText('Nenhum grupo favoritado corresponde à busca.')).toBeVisible();
  });

  it('CA14: sem grupos favoritados, mostra o vazio com "Explorar comunidades"', async () => {
    withGroups([]);
    const router = renderPage();

    expect(await screen.findByText('Você ainda não favoritou nenhum grupo.')).toBeVisible();
    expect(await screen.findByRole('link', { name: 'Grupos (0)' })).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Explorar comunidades' }));

    expect(router.state.location.pathname).toBe('/comunidades');
  });

  it('CA15: com 25 grupos, mostra 20 e "Carregar mais" traz os outros 5 na mesma ordem', async () => {
    const many = Array.from({ length: 25 }, (_, index) =>
      aFavoriteGroup(`g${index + 1}`, `Grupo ${index + 1}`, { memberCount: index + 2 }),
    );
    withGroups(many);
    renderPage();

    expect(await namesIn()).toHaveLength(20);
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));

    await waitFor(async () => expect(await namesIn()).toHaveLength(25));
    expect(await namesIn()).toEqual(many.map(({ group }) => group.name));
    expect(api.list).toHaveBeenLastCalledWith('groups', '', 2);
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
