import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import type { CollectionAlbum, CollectionSummary } from '../../collection.types';
import { MyAlbumsPage } from './MyAlbumsPage';

vi.mock('../../collection.api', () => ({
  collectionApi: { getSummary: vi.fn(), listMyAlbums: vi.fn() },
}));

vi.mock('../../sharing/sharing.api', () => ({
  sharingApi: {
    getSharing: vi.fn().mockResolvedValue({ isPublic: false, shareLink: null, username: 'elisa' }),
  },
}));

const getSummary = vi.mocked(collectionApi.getSummary);
const listMyAlbums = vi.mocked(collectionApi.listMyAlbums);

const summary: CollectionSummary = {
  collector: { firstName: 'Elisa', memberSince: '2026-10-01' },
  activeAlbums: 2,
  averageProgress: 70,
  cards: { total: 104, owned: 89, missing: 15, extraCopies: 10 },
  ownedLast7Days: 18,
  estimatedValue: { amount: '19935.00', variationPercent: null },
  featuredAlbum: null,
};

function album(overrides: Partial<CollectionAlbum>): CollectionAlbum {
  return {
    albumId: 'a1',
    title: 'Copa do Mundo 2026',
    coverUrl: null,
    publisher: 'Panini',
    description: null,
    year: 2026,
    category: { id: 'football', name: 'Futebol / Esportes' },
    totalCards: 54,
    ownedCards: 44,
    missingCards: 10,
    extraCopies: 6,
    progressPercentage: 81.48,
    estimatedValue: '12785.00',
    ...overrides,
  };
}

const albums = [
  album({}),
  album({
    albumId: 'a2',
    title: 'Pokémon Escarlate',
    category: { id: 'pokemon', name: 'Pokémon TCG' },
  }),
];

function renderPage() {
  renderWithProviders({
    routes: [{ path: paths.albums, element: <MyAlbumsPage /> }],
    initialPath: paths.albums,
    user: { id: 'user-1', role: 'CUSTOMER' },
  });
}

function albumTitles() {
  return screen
    .getAllByRole('article')
    .map((card) => within(card).getByRole('heading', { level: 2 }).textContent);
}

beforeEach(() => {
  getSummary.mockReset().mockResolvedValue(summary);
  listMyAlbums.mockReset().mockResolvedValue(albums);
});

describe('MyAlbumsPage', () => {
  it('CA1: lista os álbuns da coleção com os indicadores', async () => {
    renderPage();

    expect(await screen.findByRole('article', { name: 'Copa do Mundo 2026' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Pokémon Escarlate' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Meus álbuns' })).toBeInTheDocument();
    expect(await screen.findByRole('region', { name: 'Cartas que possuo' })).toHaveTextContent(
      '89 de 104',
    );
    expect(listMyAlbums).toHaveBeenCalledWith('recent');
  });

  it('CA11: trocar a ordenação busca de novo pela ordem escolhida', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Ordenar álbuns' }),
      'Ordenar por: Maior progresso',
    );

    expect(listMyAlbums).toHaveBeenLastCalledWith('progress');
  });

  it('CA13: a aba da categoria filtra os álbuns e "Todos" volta a mostrar todos', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });

    await userEvent.click(screen.getByRole('button', { name: /Pokémon TCG \(1\)/ }));
    expect(albumTitles()).toEqual(['Pokémon Escarlate']);

    await userEvent.click(screen.getByRole('button', { name: /Todos \(2\)/ }));
    expect(albumTitles()).toEqual(['Copa do Mundo 2026', 'Pokémon Escarlate']);
  });

  it('CA16: "Compartilhar coleção" abre o modal da CCD012 e "Solicitar álbum" leva à página em construção', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });

    expect(
      screen.getByRole('region', { name: 'Não encontrou a coleção que você coleciona?' }),
    ).toBeInTheDocument();
    const requestLinks = screen.getAllByRole('link', { name: 'Solicitar álbum' });
    expect(requestLinks).toHaveLength(2);
    requestLinks.forEach((link) => expect(link).toHaveAttribute('href', paths.albumRequest));

    await userEvent.click(screen.getByRole('button', { name: 'Compartilhar coleção' }));
    expect(await screen.findByRole('dialog', { name: 'Compartilhar coleção' })).toBeInTheDocument();
  });

  it('CA5: sem álbuns mostra a mensagem, "Ver catálogo" e "Solicitar álbum"', async () => {
    listMyAlbums.mockResolvedValue([]);
    renderPage();

    const empty = await screen.findByRole('region', { name: 'Você ainda não tem álbuns' });
    expect(within(empty).getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute(
      'href',
      paths.search,
    );
    expect(within(empty).getByRole('link', { name: 'Solicitar álbum' })).toHaveAttribute(
      'href',
      paths.albumRequest,
    );
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('CA7: mostra o carregando e, com a API fora do ar, a mensagem de erro', async () => {
    listMyAlbums.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Falha ao carregar.' }),
    );
    renderPage();

    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    expect(await screen.findByText('Falha ao carregar.')).toBeInTheDocument();
  });
});
