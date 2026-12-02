import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { api } from '@/lib/http';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { albumDetailApi } from '../../album-detail.api';
import type {
  AlbumCard,
  AlbumCardsFilter,
  AlbumCardsPage,
  CollectionAlbum,
} from '../../album-detail.types';
import { AlbumDetailPage } from './AlbumDetailPage';

vi.mock('../../album-detail.api', () => ({ albumDetailApi: { get: vi.fn(), cards: vi.fn() } }));
vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

const COPA: CollectionAlbum = {
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  publisher: 'Panini',
  coverUrl: null,
  totalCards: 54,
  category: { id: 'futebol', name: 'Futebol' },
  counts: { all: 54, owned: 44, missing: 10, duplicateCards: 7 },
  collectionAlbums: [
    { albumId: 'copa', title: 'Copa do Mundo 2026' },
    { albumId: 'destinos', title: 'Destinos Brilhantes' },
  ],
};

const DESTINOS: CollectionAlbum = {
  ...COPA,
  albumId: 'destinos',
  title: 'Destinos Brilhantes',
  totalCards: 1,
  counts: { all: 1, owned: 1, missing: 0, duplicateCards: 0 },
};

const card = (number: number, overrides: Partial<AlbumCard> = {}): AlbumCard => ({
  cardId: `carta-${String(number)}`,
  number: String(number),
  name: `Carta ${String(number)}`,
  description: null,
  variant: null,
  frontImageUrl: null,
  status: number > 44 ? 'MISSING' : 'OWNED',
  quantity: number > 44 ? 0 : 1,
  averagePrice: null,
  ...overrides,
});

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

function pageOf(numbers: number[], current: number, total: number): AlbumCardsPage {
  return {
    data: numbers.map((number) => card(number)),
    meta: { page: current, pageSize: 24, total, totalPages: Math.ceil(total / 24) },
  };
}

const SELECTIONS = [
  { id: 'argentina', name: 'Argentina', parentCategoryId: 'futebol', ownedCount: 1 },
  { id: 'brasil', name: 'Brasil', parentCategoryId: 'futebol', ownedCount: 1 },
  { id: 'uruguai', name: 'Uruguai', parentCategoryId: 'futebol', ownedCount: 0 },
];

const OPTIONS: Record<string, unknown> = {
  '/collections/me/categories': SELECTIONS,
  '/rarities': [{ id: 'rara', name: 'Rara' }],
  '/languages': [{ id: 'en', name: 'Inglês' }],
};

const hasElements = ({ q, number, rarityId, languageId }: AlbumCardsFilter) =>
  Boolean(q ?? number ?? rarityId ?? languageId);

function cardsFor(albumId: string, filter: AlbumCardsFilter, current: number) {
  const { tab, categoryId } = filter;
  if (categoryId === 'uruguai' || filter.q === 'pele') return pageOf([], 1, 0);
  if (hasElements(filter))
    return { ...pageOf([], 1, 1), data: [card(10, { name: 'Lionel Messi' })] };
  if (categoryId) return { ...pageOf([], 1, 1), data: [card(20, { name: 'Lionel Messi' })] };
  if (albumId === 'destinos') {
    return { ...pageOf([], 1, 1), data: [card(1, { name: 'Pikachu' })] };
  }
  if (tab === 'MISSING') return pageOf(range(45, 54), 1, 10);
  const first = (current - 1) * 24 + 1;
  return pageOf(range(first, Math.min(first + 23, 54)), current, 54);
}

const mocked = vi.mocked(albumDetailApi);

function renderPage(initialPath = '/albuns/copa') {
  return renderWithProviders({
    routes: [
      { path: paths.albumDetail, element: <AlbumDetailPage /> },
      { path: paths.cardProfile, element: <h1>Perfil da carta</h1> },
    ],
    initialPath,
    user: { id: 'elisa', role: 'SELLER' },
  });
}

const cardsList = () => screen.getByRole('list', { name: 'Catálogo de Cartas' });

describe('AlbumDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.get.mockImplementation((albumId) =>
      Promise.resolve(albumId === 'copa' ? COPA : DESTINOS),
    );
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
    vi.mocked(api).get.mockImplementation((url: string) => Promise.resolve(OPTIONS[url] ?? []));
  });

  it('CA1: mostra o cabeçalho e as cartas do álbum em grade, cada uma com o status do cliente', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Panini • Futebol •', { exact: false })).toHaveTextContent(
      'Panini • Futebol • 54 cartas catalogadas',
    );
    const tile = await screen.findByRole('article', { name: 'Carta 1' });
    expect(within(tile).getByText('NO ÁLBUM')).toBeInTheDocument();
    expect(within(tile).getByText('#01')).toBeInTheDocument();
    expect(mocked.cards).toHaveBeenCalledWith('copa', { tab: 'ALL', categoryId: undefined }, 1);
  });

  it('CA11: mostra as 24 primeiras e "Carregar mais" leva a 48', async () => {
    renderPage();

    expect(await screen.findByText('Exibindo 24 de 54 itens')).toBeInTheDocument();
    expect(within(cardsList()).getAllByRole('article')).toHaveLength(24);

    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));

    expect(await screen.findByText('Exibindo 48 de 54 itens')).toBeInTheDocument();
    expect(within(cardsList()).getAllByRole('article')).toHaveLength(48);
  });

  it('CA3: o ícone de lista mostra as mesmas cartas em lista, com o status de cada uma', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(screen.getByRole('button', { name: 'Exibir em lista' }));

    expect(screen.getByRole('button', { name: 'Exibir em lista' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const row = screen.getByRole('article', { name: 'Carta 1' });
    expect(within(row).getByText('NO ÁLBUM')).toBeInTheDocument();
    expect(within(cardsList()).getAllByRole('article')).toHaveLength(24);
  });

  it('CA10: a aba Faltantes mostra as 10 cartas com "FALTANDO" e "Qtd: 0"', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(screen.getByRole('button', { name: 'Faltantes 10' }));

    expect(await screen.findByText('Exibindo 10 de 10 itens')).toBeInTheDocument();
    const tiles = within(cardsList()).getAllByRole('article');
    expect(tiles).toHaveLength(10);
    expect(within(tiles[0]!).getByText('FALTANDO')).toBeInTheDocument();
    expect(within(tiles[0]!).getByLabelText('Qtd: 0')).toHaveTextContent('0');
    expect(mocked.cards).toHaveBeenLastCalledWith(
      'copa',
      { tab: 'MISSING', categoryId: undefined },
      1,
    );
  });

  it('CA12: trocar o álbum no seletor "COLEÇÃO:" mostra as cartas do outro álbum', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.selectOptions(screen.getByLabelText('COLEÇÃO:'), 'Destinos Brilhantes');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Destinos Brilhantes' }),
    ).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Pikachu' })).toBeInTheDocument();
    expect(screen.getByLabelText('COLEÇÃO:')).toHaveValue('destinos');
  });

  it('CA5: álbum sem cartas mostra "Nenhuma carta cadastrada para este álbum ainda"', async () => {
    mocked.get.mockResolvedValue({
      ...COPA,
      counts: { all: 0, owned: 0, missing: 0, duplicateCards: 0 },
    });
    mocked.cards.mockResolvedValue(pageOf([], 1, 0));
    renderPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Nenhuma carta cadastrada para este álbum ainda',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Catálogo de Cartas' })).not.toBeInTheDocument();
  });

  it('CA7: mostra carregando enquanto a resposta não chega e depois o erro com a mensagem da API', async () => {
    let fail: (error: unknown) => void = () => undefined;
    mocked.get.mockReturnValue(new Promise((_, reject) => (fail = reject)));
    renderPage();

    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    fail(new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'API fora do ar' }));

    expect(await screen.findByText('API fora do ar')).toBeInTheDocument();
  });

  it('CA7: o erro ao buscar as cartas aparece no lugar da grade, com a mensagem da API', async () => {
    mocked.cards.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'Falha ao listar as cartas' }),
    );
    renderPage();

    expect(await screen.findByText('Falha ao listar as cartas')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Copa do Mundo 2026' }),
    ).toBeInTheDocument();
  });

  it('CA9: álbum fora da coleção informa que o álbum não foi encontrado', async () => {
    mocked.get.mockRejectedValue(
      new ApiError({ status: 404, code: 'COLLECTION_ALBUM_NOT_FOUND', message: 'Não encontrado' }),
    );
    renderPage('/albuns/pokemon');

    expect(
      await screen.findByRole('heading', { name: 'Álbum não encontrado' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Este álbum não está na sua coleção.')).toBeInTheDocument();
  });

  it('CCD034 R7: a lista "Seleção" mostra as seleções do álbum com as figurinhas possuídas', async () => {
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Filtrar por seleção: Todas as seleções' }),
    );

    const menu = screen.getByRole('menu', { name: 'Filtrar por seleção' });
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual([
      'Todas as seleções',
      'Argentina1 figurinha',
      'Brasil1 figurinha',
      'Uruguai0 figurinhas',
    ]);
    expect(vi.mocked(api).get.mock.calls).toContainEqual([
      '/collections/me/categories',
      {
        albumId: 'copa',
      },
    ]);
  });

  it('CCD034 CA1: escolher a Argentina mostra só as cartas dela, de 54 do álbum', async () => {
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Filtrar por seleção: Todas as seleções' }),
    );

    await userEvent.click(screen.getByRole('menuitem', { name: /Argentina/ }));

    expect(await screen.findByRole('article', { name: 'Lionel Messi' })).toBeInTheDocument();
    expect(screen.getByText('Exibindo 1 de 54 itens')).toBeInTheDocument();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(mocked.cards).toHaveBeenLastCalledWith(
      'copa',
      { tab: 'ALL', categoryId: 'argentina' },
      1,
    );
    expect(
      screen.getByRole('button', { name: 'Filtrar por seleção: Argentina' }),
    ).toBeInTheDocument();
  });

  it('CCD034 CA3: a seleção sem figurinhas mostra o aviso e a orientação para voltar', async () => {
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Filtrar por seleção: Todas as seleções' }),
    );

    await userEvent.click(screen.getByRole('menuitem', { name: /Uruguai/ }));

    expect(
      await screen.findByRole('heading', {
        name: 'Nenhuma figurinha encontrada para esta categoria',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Escolha outra seleção ou volte para "Todas as seleções".'),
    ).toBeInTheDocument();
    expect(screen.getByText('Exibindo 0 de 54 itens')).toBeInTheDocument();
  });

  it('CCD034 R2: "Todas as seleções" volta a lista inteira e Esc fecha a lista', async () => {
    renderPage();
    const trigger = await screen.findByRole('button', {
      name: 'Filtrar por seleção: Todas as seleções',
    });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('menuitem', { name: /Brasil/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por seleção: Brasil' }));

    await userEvent.click(screen.getByRole('menuitem', { name: 'Todas as seleções' }));
    expect(await screen.findByRole('article', { name: 'Carta 1' })).toBeInTheDocument();

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('CCD037 CA1: raridade e parte do nome filtram a lista do álbum', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: 'Raridades' }),
      'rara',
    );
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou número' }),
      'mess',
    );

    expect(await screen.findByRole('article', { name: 'Lionel Messi' })).toBeInTheDocument();
    expect(screen.getByText('Exibindo 1 de 54 itens')).toBeInTheDocument();
    expect(mocked.cards).toHaveBeenLastCalledWith(
      'copa',
      { tab: 'ALL', categoryId: undefined, q: 'mess', rarityId: 'rara' },
      1,
    );
  });

  it('CCD037 CA8: o Nº e o idioma entram na consulta junto com a aba', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: /^Faltantes/ }));

    await userEvent.type(screen.getByRole('textbox', { name: 'Nº (#01 a #54)' }), ' 10 ');
    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: 'Todos os idiomas' }),
      'en',
    );

    await waitFor(() =>
      expect(mocked.cards).toHaveBeenLastCalledWith(
        'copa',
        { tab: 'MISSING', categoryId: undefined, number: '10', languageId: 'en' },
        1,
      ),
    );
  });

  it('CCD037 CA3: sem resultado mostra o aviso, e "Limpar filtros" volta todas as cartas', async () => {
    renderPage();
    const search = await screen.findByRole('searchbox', {
      name: 'Buscar carta pelo nome ou número',
    });

    await userEvent.type(search, 'pele');

    expect(
      await screen.findByRole('heading', { name: 'Nenhum card encontrado com estes elementos' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(search).toHaveValue('');
    expect(await screen.findByRole('article', { name: 'Carta 1' })).toBeInTheDocument();
  });

  it('CA13: "+ Adicionar carta" abre o modal e a busca procura só nas cartas do álbum', async () => {
    vi.mocked(api).get.mockResolvedValue([]);
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' });

    await userEvent.click(screen.getByRole('button', { name: '+ Adicionar carta' }));
    const dialog = await screen.findByRole('dialog', { name: 'Adicionar carta' });
    await userEvent.type(
      within(dialog).getByLabelText('Buscar carta pelo nome ou pelo número'),
      'mbappé',
    );

    await waitFor(() =>
      expect(vi.mocked(api).get.mock.calls).toContainEqual([
        '/cards/search',
        { q: 'mbappé', albumId: 'copa' },
      ]),
    );
  });

  it('CA13: "Fechar" fecha o modal e volta ao detalhe do álbum', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' });
    await userEvent.click(screen.getByRole('button', { name: '+ Adicionar carta' }));
    const dialog = await screen.findByRole('dialog', { name: 'Adicionar carta' });

    const [closeButton] = within(dialog).getAllByRole('button', { name: 'Fechar' });
    await userEvent.click(closeButton!);

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Adicionar carta' })).not.toBeInTheDocument(),
    );
  });

  it('L17: "Ver Detalhes" leva ao perfil da carta', async () => {
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(within(tile).getByRole('link', { name: 'Ver Detalhes de Carta 1' }));

    expect(await screen.findByRole('heading', { name: 'Perfil da carta' })).toBeInTheDocument();
  });
});
