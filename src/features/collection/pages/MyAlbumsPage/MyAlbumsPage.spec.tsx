import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { albumDetailPathFor, paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import type { CollectionAlbum, CollectionSummary } from '../../collection.types';
import { MyAlbumsPage } from './MyAlbumsPage';

vi.mock('../../collection.api', () => ({
  collectionApi: { getSummary: vi.fn(), listMyAlbums: vi.fn(), removeAlbum: vi.fn() },
}));

vi.mock('../../sharing/sharing.api', () => ({
  sharingApi: {
    getSharing: vi.fn().mockResolvedValue({ isPublic: false, shareLink: null, username: 'elisa' }),
  },
}));

const getSummary = vi.mocked(collectionApi.getSummary);
const listMyAlbums = vi.mocked(collectionApi.listMyAlbums);
const removeAlbum = vi.mocked(collectionApi.removeAlbum);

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
  removeAlbum.mockReset().mockResolvedValue(undefined);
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

describe('MyAlbumsPage — busca (CCD009)', () => {
  const collection = [
    album({}),
    album({
      albumId: 'a2',
      title: 'Destinos Brilhantes',
      year: 2024,
      category: { id: 'pokemon', name: 'Pokémon TCG' },
    }),
    album({
      albumId: 'a3',
      title: 'Pokémon Espada',
      year: 2026,
      category: { id: 'pokemon', name: 'Pokémon TCG' },
    }),
    album({ albumId: 'a4', title: 'Legend of Blue Eyes', year: 2002, category: null }),
  ];

  const searchField = () =>
    screen.getByRole('searchbox', { name: 'Buscar álbum pelo nome ou ano' });

  async function renderWithAlbums() {
    listMyAlbums.mockResolvedValue(collection);
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
  }

  it('CA1: digitar um trecho do nome filtra a lista na hora, sem confirmar', async () => {
    await renderWithAlbums();

    await userEvent.type(searchField(), 'cop');

    expect(albumTitles()).toEqual(['Copa do Mundo 2026']);
    expect(listMyAlbums).toHaveBeenCalledTimes(1);
  });

  it('CA2: o ano de 4 dígitos mostra só o álbum daquele ano', async () => {
    await renderWithAlbums();

    await userEvent.type(searchField(), '2002');

    expect(albumTitles()).toEqual(['Legend of Blue Eyes']);
  });

  it('CA3: apagar o texto volta a mostrar todos os álbuns', async () => {
    await renderWithAlbums();
    await userEvent.type(searchField(), 'cop');

    await userEvent.clear(searchField());

    expect(albumTitles()).toEqual([
      'Copa do Mundo 2026',
      'Destinos Brilhantes',
      'Pokémon Espada',
      'Legend of Blue Eyes',
    ]);
  });

  it('CA4: o álbum do resultado leva ao detalhe dele', async () => {
    await renderWithAlbums();
    await userEvent.type(searchField(), 'espada');

    const result = screen.getByRole('article', { name: 'Pokémon Espada' });

    expect(within(result).getByRole('link', { name: 'Abrir álbum' })).toHaveAttribute(
      'href',
      albumDetailPathFor('a3'),
    );
  });

  it('CA5: sem álbuns mostra o vazio da CCD008, sem o campo de busca', async () => {
    listMyAlbums.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByRole('region', { name: 'Você ainda não tem álbuns' })).toBeVisible();
    expect(
      screen.queryByRole('searchbox', { name: 'Buscar álbum pelo nome ou ano' }),
    ).not.toBeInTheDocument();
  });

  it('CA9: acha o álbum sem o acento e, pelo ano, todos os álbuns daquele ano', async () => {
    await renderWithAlbums();

    await userEvent.type(searchField(), 'pokemon');
    expect(albumTitles()).toEqual(['Pokémon Espada']);

    await userEvent.clear(searchField());
    await userEvent.type(searchField(), '2026');
    expect(albumTitles()).toEqual(['Copa do Mundo 2026', 'Pokémon Espada']);
  });

  it('CA10: sem resultado mostra a mensagem com o texto e o bloco de solicitar álbum', async () => {
    await renderWithAlbums();

    await userEvent.type(searchField(), 'xyz');

    expect(
      screen.getByRole('heading', { name: 'Nenhum álbum encontrado para "xyz"' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    const prompt = screen.getByRole('region', {
      name: 'Não encontrou a coleção que você coleciona?',
    });
    expect(within(prompt).getByRole('link', { name: 'Solicitar álbum' })).toHaveAttribute(
      'href',
      paths.albumRequest,
    );
  });

  it('L4: a busca combina com a aba de categoria selecionada', async () => {
    await renderWithAlbums();
    await userEvent.click(screen.getByRole('button', { name: /Pokémon TCG \(2\)/ }));

    await userEvent.type(searchField(), '2026');

    expect(albumTitles()).toEqual(['Pokémon Espada']);
  });
});

describe('MyAlbumsPage — remover (CCD011)', () => {
  async function removeFromMenu(title: string) {
    const card = await screen.findByRole('article', { name: title });
    await userEvent.click(within(card).getByRole('button', { name: `Opções do álbum ${title}` }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Remover da minha coleção' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover álbum' }));
  }

  it('CA2 e R10: confirmar tira o álbum da lista, atualiza os indicadores e mostra o aviso', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
    listMyAlbums.mockResolvedValue([albums[1]!]);
    getSummary.mockResolvedValue({ ...summary, activeAlbums: 1 });

    await removeFromMenu('Copa do Mundo 2026');

    expect(await screen.findByText('Álbum removido da sua coleção')).toBeVisible();
    await waitFor(() => expect(albumTitles()).toEqual(['Pokémon Escarlate']));
    expect(removeAlbum.mock.calls[0]?.[0]).toBe('a1');
    expect(getSummary).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('CA2: ao remover o último álbum, mostra o vazio da coleção com o aviso', async () => {
    listMyAlbums.mockResolvedValue([albums[0]!]);
    renderPage();
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
    listMyAlbums.mockResolvedValue([]);

    await removeFromMenu('Copa do Mundo 2026');

    expect(await screen.findByRole('region', { name: 'Você ainda não tem álbuns' })).toBeVisible();
    expect(screen.getByText('Álbum removido da sua coleção')).toBeVisible();
  });

  it('CA6: com a API fora do ar, mostra o erro no modal e o álbum continua na lista', async () => {
    removeAlbum.mockRejectedValue(
      new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Serviço indisponível.' }),
    );
    renderPage();

    await removeFromMenu('Copa do Mundo 2026');

    expect(await screen.findByRole('alert')).toHaveTextContent('Serviço indisponível.');
    expect(screen.getByRole('article', { name: 'Copa do Mundo 2026' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByText('Álbum removido da sua coleção')).not.toBeInTheDocument();
  });
});
