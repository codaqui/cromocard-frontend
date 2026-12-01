import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';
import type { PublicListing } from '@/types/public-listing';

import { searchApi } from '../../search.api';
import type { CatalogCard, SearchSummary } from '../../search.types';
import { SearchPage } from './SearchPage';

vi.mock('../../search.api', () => ({
  searchApi: {
    summary: vi.fn(),
    group: vi.fn(),
    cards: vi.fn(),
    albums: vi.fn(),
    categories: vi.fn(),
    rarities: vi.fn(),
    languages: vi.fn(),
  },
}));

const listing = (index: number): PublicListing => ({
  id: `l${index}`,
  price: '380.00',
  imageUrl: null,
  card: { id: `carta-${index}`, name: `Charizard VMAX ${index}` },
  category: { id: 'pokemon', name: 'Pokémon' },
  album: { id: 'a', title: 'Espada & Escudo' },
  condition: { id: 'nm', name: 'Near Mint' },
  seller: { id: 's1', username: 'rodrigo_slabs' },
});

const SUMMARY: SearchSummary = {
  listings: [listing(1), listing(2), listing(3), listing(4)],
  users: [
    { id: 'u1', username: 'charizard_king', avatarUrl: null, salesCount: 312 },
    { id: 'u2', username: 'rodrigo_slabs', avatarUrl: null, salesCount: 340 },
  ],
  groups: [
    { id: 'g1', name: 'Clube do Charizard', membersCount: 1120, accessType: 'OPEN' },
    { id: 'g2', name: 'Colecionadores SP', membersCount: 184, accessType: 'CLOSED' },
  ],
  albums: [{ id: 'a1', title: 'Destinos Brilhantes', category: null, totalCards: 198 }],
  counts: { cards: 842, users: 36, groups: 12, albums: 5 },
};

const EMPTY: SearchSummary = {
  listings: [],
  users: [],
  groups: [],
  albums: [],
  counts: { cards: 0, users: 0, groups: 0, albums: 0 },
};

const MESSI: CatalogCard = {
  id: 'messi',
  name: 'Lionel Messi',
  number: '10',
  frontImageUrl: null,
  album: { id: 'copa', title: 'Copa do Mundo 2026' },
  rarity: { id: 'lendaria', name: 'Lendária' },
};

const page = <T,>(data: T[], current = 1, total = data.length) => ({
  data,
  meta: { page: current, pageSize: 8, total, totalPages: Math.ceil(total / 8) },
});

const mocked = vi.mocked(searchApi);

function renderSearch(query: string, user: AuthenticatedUser | null = null) {
  return renderWithProviders({
    routes: [
      { path: paths.search, element: <SearchPage /> },
      { path: paths.communities, element: <h1>Comunidades</h1> },
      { path: paths.cardProfile, element: <h1>Perfil da carta</h1> },
    ],
    initialPath: `${paths.search}${query}`,
    user,
  });
}

describe('SearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.summary.mockResolvedValue(SUMMARY);
    mocked.cards.mockResolvedValue(page([MESSI]));
    mocked.albums.mockResolvedValue(page([{ id: 'copa', title: 'Copa do Mundo 2026' }]));
    mocked.categories.mockResolvedValue([{ id: 'futebol', name: 'Futebol' }]);
    mocked.rarities.mockResolvedValue([{ id: 'lendaria', name: 'Lendária' }]);
    mocked.languages.mockResolvedValue([{ id: 'pt', name: 'Português - Brasil' }]);
  });

  it('CA1: mostra o título, o resumo, as abas e os grupos da aba Tudo', async () => {
    renderSearch('?q=charizard');

    expect(
      await screen.findByRole('heading', { name: 'Resultados para “charizard”' }),
    ).toBeInTheDocument();
    expect(screen.getByText('842 cartas, 36 usuários, 12 grupos e 5 álbuns')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tudo (895)' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      within(screen.getByRole('list', { name: 'Cartas' })).getAllByRole('listitem'),
    ).toHaveLength(4);
    expect(screen.getByText('312 vendas')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Álbum Destinos Brilhantes' })).toBeInTheDocument();
  });

  it('CA2: "Ver todos →" de Usuários abre a aba com 8 por vez e "Carregar mais"', async () => {
    const user = { id: 'u3', username: 'ana_cards', avatarUrl: null, salesCount: null };
    mocked.group.mockResolvedValue(page([user], 1, 36));
    renderSearch('?q=charizard');

    const users = await screen.findByRole('region', { name: 'Usuários' });
    await userEvent.click(within(users).getByRole('button', { name: 'Ver todos →' }));

    expect(await screen.findByText('ana_cards')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Usuários (36)' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(mocked.group).toHaveBeenCalledWith('usuarios', 'charizard', 1);
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));
    expect(mocked.group).toHaveBeenLastCalledWith('usuarios', 'charizard', 2);
  });

  it('CA3: o anúncio abre o detalhe do anúncio (L21)', async () => {
    renderSearch('?q=charizard');

    const link = await screen.findByRole('link', { name: /Charizard VMAX 1/ });

    expect(link).toHaveAttribute('href', '/anuncios/l1');
  });

  it('CA7: termo sem resultado mostra "0 resultados", a mensagem e o texto de apoio', async () => {
    mocked.summary.mockResolvedValue(EMPTY);
    renderSearch('?q=inexistente');

    expect(await screen.findByText('0 resultados')).toBeInTheDocument();
    expect(
      screen.getByText('Nenhum resultado encontrado para o termo pesquisado'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Confira a grafia ou busque pelo nome da coleção.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('L14: sem termo, mostra a página de busca sem resultados e não consulta a API', async () => {
    renderSearch('');

    expect(await screen.findByRole('heading', { name: 'Pesquisar' })).toBeInTheDocument();
    expect(mocked.summary).not.toHaveBeenCalled();
  });

  it('L6: o visitante em "Entrar no grupo" vê o Entre para continuar com o texto do grupo', async () => {
    renderSearch('?q=charizard');

    await userEvent.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));

    const dialog = await screen.findByRole('dialog', { name: 'Entre para continuar' });
    expect(
      within(dialog).getByText('Faça login para entrar no grupo. É rápido e grátis.'),
    ).toBeInTheDocument();
  });

  it('o cliente logado em "Solicitar entrada" vai para as comunidades', async () => {
    renderSearch('?q=charizard', { id: 'c1', role: 'CUSTOMER' });

    await userEvent.click(await screen.findByRole('button', { name: 'Solicitar entrada' }));

    expect(await screen.findByRole('heading', { name: 'Comunidades' })).toBeInTheDocument();
  });

  it('CA17: a aba Cartas mostra o catálogo com os filtros, e a carta abre o perfil', async () => {
    renderSearch('?q=messi&tipo=cartas');

    expect(await screen.findByRole('region', { name: 'Filtros das cartas' })).toBeInTheDocument();
    expect(mocked.cards).toHaveBeenCalledWith({ q: 'messi' }, 1);
    await userEvent.click(await screen.findByRole('link', { name: /Lionel Messi/ }));
    expect(await screen.findByRole('heading', { name: 'Perfil da carta' })).toBeInTheDocument();
  });

  it('mostra o erro quando a busca falha', async () => {
    mocked.summary.mockRejectedValue(new Error('falhou'));
    renderSearch('?q=charizard');

    expect(await screen.findByText('Não foi possível carregar a busca.')).toBeInTheDocument();
  });

  it('L10: as abas Grupos e Álbuns mostram só o seu grupo, e o grupo pede login', async () => {
    mocked.group.mockImplementation((tab) =>
      Promise.resolve(tab === 'grupos' ? page(SUMMARY.groups, 1, 12) : page(SUMMARY.albums, 1, 5)),
    );
    renderSearch('?q=charizard&tipo=grupos');

    await userEvent.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));
    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Fechar' })[0] as HTMLElement);

    await userEvent.click(screen.getByRole('tab', { name: 'Álbuns (5)' }));
    expect(
      await screen.findByRole('heading', { name: 'Álbum Destinos Brilhantes' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Clube do Charizard')).not.toBeInTheDocument();
  });

  it('L10: a aba de um grupo sem resultado mostra o vazio da busca', async () => {
    mocked.group.mockResolvedValue(page([]));
    renderSearch('?q=charizard&tipo=usuarios');

    expect(
      await screen.findByRole('heading', {
        name: 'Nenhum resultado encontrado para o termo pesquisado',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });

  it('mostra o erro quando a aba de um grupo falha', async () => {
    mocked.group.mockRejectedValue(new Error('falhou'));
    renderSearch('?q=charizard&tipo=usuarios');

    expect(await screen.findByText('Não foi possível carregar a busca.')).toBeInTheDocument();
  });

  it('a busca da aba Cartas troca o termo da página', async () => {
    renderSearch('?q=messi&tipo=cartas');

    const field = await screen.findByRole('searchbox', {
      name: 'Buscar carta pelo nome ou número',
    });
    await userEvent.clear(field);
    await userEvent.type(field, 'neymar{Enter}');

    expect(
      await screen.findByRole('heading', { name: 'Resultados para “neymar”' }),
    ).toBeInTheDocument();
    expect(mocked.cards).toHaveBeenLastCalledWith({ q: 'neymar' }, 1);
  });
});
