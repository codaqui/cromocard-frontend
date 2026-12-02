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
  AlbumCardCounts,
  AlbumCardsFilter,
  AlbumCardsPage,
  CardHolding,
  CollectionAlbum,
  CollectionCardStatus,
} from '../../album-detail.types';
import { AlbumDetailPage } from './AlbumDetailPage';

vi.mock('../../album-detail.api', () => ({
  albumDetailApi: {
    get: vi.fn(),
    cards: vi.fn(),
    mark: vi.fn(),
    reset: vi.fn(),
    setQuantity: vi.fn(),
    decrement: vi.fn(),
    remove: vi.fn(),
  },
}));
vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

const COPA: CollectionAlbum = {
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  publisher: 'Panini',
  coverUrl: null,
  totalCards: 54,
  category: { id: 'futebol', name: 'Futebol' },
  counts: { all: 54, owned: 44, missing: 10, duplicateCards: 7, extraCopies: 7 },
  estimatedValue: '12785.00',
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
  counts: { all: 1, owned: 1, missing: 0, duplicateCards: 0, extraCopies: 0 },
};

const savedHoldings = new Map<string, CardHolding>();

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
  ...savedHoldings.get(`carta-${String(number)}`),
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
  if (tab === 'MISSING') {
    const missing = range(1, 54).filter((number) => card(number).status === 'MISSING');
    return pageOf(missing, 1, missing.length);
  }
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

/** A API grava a marcação e responde com a carta e as contagens que o teste informa. */
function apiSaves(holding: CardHolding, counts: AlbumCardCounts) {
  mocked.mark.mockImplementation((cardId: string) => {
    savedHoldings.set(cardId, holding);
    return Promise.resolve({
      card: { cardId, ...holding },
      album: { albumId: 'copa', progressPercentage: 0, counts },
    });
  });
}

async function markOn(cardName: string, marker: string) {
  const tile = await screen.findByRole('article', { name: cardName });
  await userEvent.click(within(tile).getByRole('button', { name: marker }));
  return tile;
}

const tabButton = (name: string) => screen.getByRole('button', { name });

describe('AlbumDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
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
      counts: { all: 0, owned: 0, missing: 0, duplicateCards: 0, extraCopies: 0 },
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
        .getAllByRole('menuitemradio')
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

    await userEvent.click(screen.getByRole('menuitemradio', { name: /Argentina/ }));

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

    await userEvent.click(screen.getByRole('menuitemradio', { name: /Uruguai/ }));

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

  it('CCD034 R5: sem seleção escolhida, a aba vazia não mostra o aviso da seleção', async () => {
    mocked.cards.mockResolvedValue(pageOf([], 1, 0));
    renderPage();

    await screen.findByRole('button', { name: 'Filtrar por seleção: Todas as seleções' });
    await waitFor(() => expect(mocked.cards).toHaveBeenCalled());

    expect(
      screen.queryByRole('heading', { name: 'Nenhuma figurinha encontrada para esta categoria' }),
    ).not.toBeInTheDocument();
  });

  it('CCD034 R2: "Todas as seleções" volta a lista inteira e Esc fecha a lista', async () => {
    renderPage();
    const trigger = await screen.findByRole('button', {
      name: 'Filtrar por seleção: Todas as seleções',
    });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('menuitemradio', { name: /Brasil/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por seleção: Brasil' }));

    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Todas as seleções' }));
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
    await waitFor(() =>
      expect(mocked.cards).toHaveBeenLastCalledWith(
        'copa',
        { tab: 'ALL', categoryId: undefined, q: 'mess', rarityId: 'rara' },
        1,
      ),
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
    expect(search).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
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

describe('AlbumDetailPage — marcar a carta (CCD014)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
    savedHoldings.set('carta-9', { status: 'MISSING', quantity: 0 });
    mocked.get.mockResolvedValue(COPA);
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
  });

  it('CA1: "Possuo" numa faltante muda a carta e as contagens antes da resposta da API', async () => {
    let respond: (marking: Awaited<ReturnType<typeof albumDetailApi.mark>>) => void = () =>
      undefined;
    mocked.mark.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    renderPage();

    const tile = await markOn('Carta 9', 'Possuo');

    expect(within(tile).getByText('NO ÁLBUM')).toBeInTheDocument();
    expect(within(tile).getByRole('button', { name: 'Possuo' })).toBeDisabled();
    expect(tabButton('Possuo 45')).toBeInTheDocument();
    expect(tabButton('Faltantes 9')).toBeInTheDocument();
    expect(mocked.mark).toHaveBeenCalledWith('carta-9', 'OWNED');
    savedHoldings.set('carta-9', { status: 'OWNED', quantity: 1 });
    respond({
      card: { cardId: 'carta-9', status: 'OWNED', quantity: 1 },
      album: {
        albumId: 'copa',
        progressPercentage: 83.33,
        counts: { ...COPA.counts, owned: 45, missing: 9 },
      },
    });
    await waitFor(() => expect(mocked.cards).toHaveBeenCalledTimes(2));
    expect(within(tile).getByText('NO ÁLBUM')).toBeInTheDocument();
  });

  it('CA3: "Falta" numa possuída deixa a carta faltante com "Qtd: 0"', async () => {
    apiSaves({ status: 'MISSING', quantity: 0 }, { ...COPA.counts, owned: 43, missing: 11 });
    renderPage();

    const tile = await markOn('Carta 1', 'Falta');

    expect(within(tile).getByText('FALTANDO')).toBeInTheDocument();
    expect(within(tile).getByLabelText('Qtd: 0')).toHaveTextContent('0');
    expect(tabButton('Faltantes 11')).toBeInTheDocument();
  });

  it('CA5: "Repetida" numa possuída mostra 2 unidades e o selo de repetida (L13)', async () => {
    apiSaves(
      { status: 'DUPLICATE', quantity: 2 },
      { ...COPA.counts, duplicateCards: 8, extraCopies: 8 },
    );
    renderPage();

    const tile = await markOn('Carta 1', 'Repetida');

    expect(within(tile).getByText('1 REPETIDA')).toBeInTheDocument();
    expect(within(tile).getByLabelText('Qtd: 2')).toHaveTextContent('2');
    expect(within(tile).getByRole('button', { name: 'Repetida' })).toBeDisabled();
    expect(await screen.findByRole('button', { name: 'Repetidas 8' })).toBeInTheDocument();
  });

  it('CA7: com a API fora do ar, a carta volta ao status anterior e o aviso aparece', async () => {
    mocked.mark.mockRejectedValue(
      new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Network Error' }),
    );
    renderPage();

    const tile = await markOn('Carta 9', 'Possuo');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível salvar. Verifique a conexão e tente novamente.',
    );
    expect(within(tile).getByText('FALTANDO')).toBeInTheDocument();
    expect(within(tile).getByRole('button', { name: 'Falta' })).toBeDisabled();
    expect(tabButton('Possuo 44')).toBeInTheDocument();
    expect(tabButton('Faltantes 10')).toBeInTheDocument();
  });

  it('CA7: "Fechar aviso" tira o aviso da tela', async () => {
    mocked.mark.mockRejectedValue(new Error('Network Error'));
    renderPage();
    await markOn('Carta 9', 'Possuo');
    await screen.findByText('Não foi possível salvar. Verifique a conexão e tente novamente.');

    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(
      screen.queryByText('Não foi possível salvar. Verifique a conexão e tente novamente.'),
    ).not.toBeInTheDocument();
  });

  it('L14: na aba Faltantes, a carta marcada como possuída sai da lista com a resposta', async () => {
    savedHoldings.clear();
    apiSaves({ status: 'OWNED', quantity: 1 }, { ...COPA.counts, owned: 45, missing: 9 });
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });
    await userEvent.click(tabButton('Faltantes 10'));
    await screen.findByText('Exibindo 10 de 10 itens');

    await markOn('Carta 45', 'Possuo');

    expect(await screen.findByText('Exibindo 9 de 9 itens')).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Carta 45' })).not.toBeInTheDocument();
    expect(tabButton('Faltantes 9')).toBeInTheDocument();
  });

  it('R10: duas marcações seguidas vão à API na ordem dos cliques e a tela fica com a última', async () => {
    const statuses: CollectionCardStatus[] = [];
    mocked.mark.mockImplementation((cardId: string, status: CollectionCardStatus) => {
      statuses.push(status);
      const holding = { status, quantity: status === 'DUPLICATE' ? 2 : 1 };
      savedHoldings.set(cardId, holding);
      return Promise.resolve({
        card: { cardId, ...holding },
        album: { albumId: 'copa', progressPercentage: 0, counts: COPA.counts },
      });
    });
    renderPage();

    const tile = await markOn('Carta 9', 'Possuo');
    await userEvent.click(within(tile).getByRole('button', { name: 'Repetida' }));

    await waitFor(() => expect(statuses).toEqual(['OWNED', 'DUPLICATE']));
    expect(await within(tile).findByText('1 REPETIDA')).toBeInTheDocument();
  });
});

describe('AlbumDetailPage — progresso do álbum (CCD019)', () => {
  const progressPanel = () => screen.getByRole('region', { name: 'Progresso do álbum' });
  const stats = () => screen.getByRole('list', { name: 'Resumo do álbum' });
  const statOf = (title: string) =>
    within(stats())
      .getAllByRole('listitem')
      .find((item) => item.textContent?.startsWith(title));

  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
    savedHoldings.set('carta-9', { status: 'MISSING', quantity: 0 });
    mocked.get.mockResolvedValue(COPA);
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
  });

  it('CA1: o cabeçalho mostra 81% Concluído, 44 de 54 e os indicadores do álbum', async () => {
    renderPage();

    await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' });
    expect(progressPanel()).toHaveTextContent(
      'Progresso do Álbum: 81% Concluído44 de 54 cartas colecionadas (Faltam apenas 10 cartas)',
    );
    expect(statOf('NO ÁLBUM')).toHaveTextContent('NO ÁLBUM44cartas (81%)');
    expect(statOf('VALOR ESTIMADO')).toHaveTextContent('VALOR ESTIMADOR$ 12.785');
  });

  it('CA6: marcar Possuo leva o cabeçalho a 45 de 54 e 83% antes da resposta, sem recarregar', async () => {
    let respond: (marking: Awaited<ReturnType<typeof albumDetailApi.mark>>) => void = () =>
      undefined;
    mocked.mark.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    renderPage();

    await markOn('Carta 9', 'Possuo');

    expect(progressPanel()).toHaveTextContent('83% Concluído');
    expect(progressPanel()).toHaveTextContent(
      '45 de 54 cartas colecionadas (Faltam apenas 9 cartas)',
    );
    expect(statOf('NO ÁLBUM')).toHaveTextContent('NO ÁLBUM45cartas (83%)');
    expect(statOf('FALTANTES')).toHaveTextContent('FALTANTES9para fechar');
    savedHoldings.set('carta-9', { status: 'OWNED', quantity: 1 });
    respond({
      card: { cardId: 'carta-9', status: 'OWNED', quantity: 1 },
      album: {
        albumId: 'copa',
        progressPercentage: 83.33,
        counts: { ...COPA.counts, owned: 45, missing: 9 },
      },
    });
    await waitFor(() => expect(mocked.cards).toHaveBeenCalledTimes(2));
    expect(progressPanel()).toHaveTextContent('45 de 54');
    expect(mocked.get).toHaveBeenCalledTimes(1);
  });

  it('CA6: marcar Repetida numa possuída soma uma cópia em REPETIDAS antes da resposta', async () => {
    mocked.mark.mockReturnValue(new Promise(() => undefined));
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });
    expect(statOf('REPETIDAS')).toHaveTextContent('REPETIDAS7a mais');

    await markOn('Carta 1', 'Repetida');

    expect(statOf('REPETIDAS')).toHaveTextContent('REPETIDAS8a mais');
  });

  it('CA6: se a marcação falha, o cabeçalho volta a 44 de 54', async () => {
    mocked.mark.mockRejectedValue(new Error('Network Error'));
    renderPage();

    await markOn('Carta 9', 'Possuo');

    await screen.findByRole('alert');
    expect(progressPanel()).toHaveTextContent('81% Concluído');
    expect(progressPanel()).toHaveTextContent('44 de 54');
  });

  it('CA4: álbum sem total de cartas mostra "Progresso indisponível" no lugar da barra', async () => {
    mocked.get.mockResolvedValue({ ...COPA, totalCards: 0 });
    renderPage();

    await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' });
    expect(progressPanel()).toHaveTextContent('Progresso indisponível');
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});

describe('AlbumDetailPage — resetar o progresso do álbum (CCD035)', () => {
  const progressPanel = () => screen.getByRole('region', { name: 'Progresso do álbum' });
  const RESET_COUNTS = { all: 54, owned: 0, missing: 54, duplicateCards: 0, extraCopies: 0 };

  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
    mocked.get.mockResolvedValue(COPA);
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
    mocked.reset.mockImplementation((albumId) => {
      range(1, 54).forEach((number) =>
        savedHoldings.set(`carta-${String(number)}`, { status: 'MISSING', quantity: 0 }),
      );
      mocked.get.mockResolvedValue({ ...COPA, counts: RESET_COUNTS });
      return Promise.resolve({ albumId, resetCards: 44, counts: RESET_COUNTS });
    });
  });

  it('CA1: confirmar o reset mostra o aviso, o cabeçalho em 0% e todas as cartas faltando', async () => {
    renderPage();
    await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(screen.getByRole('button', { name: 'Mais ações do álbum' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Resetar progresso' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Resetar o progresso do álbum?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Resetar progresso' }));

    expect(await screen.findByText('Progresso do álbum resetado')).toBeInTheDocument();
    await waitFor(() => expect(progressPanel()).toHaveTextContent('0% Concluído'));
    expect(progressPanel()).toHaveTextContent('0 de 54 cartas colecionadas');
    await waitFor(() =>
      expect(screen.getByRole('article', { name: 'Carta 1' })).toHaveTextContent('FALTANDO'),
    );
    expect(mocked.reset).toHaveBeenCalledWith('copa');
  });

  it('CA8: depois do reset, o menu deixa "Resetar progresso" desabilitado', async () => {
    mocked.get.mockResolvedValue({ ...COPA, counts: RESET_COUNTS });
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'Copa do Mundo 2026' });

    await userEvent.click(screen.getByRole('button', { name: 'Mais ações do álbum' }));

    expect(screen.getByRole('menuitem', { name: 'Resetar progresso' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});

describe('AlbumDetailPage — quantidade da carta (CCD017)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
    mocked.get.mockResolvedValue(COPA);
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
  });

  it('CA1 e CA6: "+" em "Qtd: 1" grava 2 e a carta fica com "Qtd: 2" e o selo de repetida (L6)', async () => {
    let respond: (marking: Awaited<ReturnType<typeof albumDetailApi.setQuantity>>) => void = () =>
      undefined;
    mocked.setQuantity.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Aumentar a quantidade' }));

    expect(mocked.setQuantity).toHaveBeenCalledWith('carta-1', 2);
    expect(within(tile).getByLabelText('Qtd: 1')).toHaveTextContent('1');
    expect(within(tile).getByRole('button', { name: 'Aumentar a quantidade' })).toBeDisabled();
    savedHoldings.set('carta-1', { status: 'DUPLICATE', quantity: 2 });
    respond({
      card: { cardId: 'carta-1', status: 'DUPLICATE', quantity: 2 },
      album: {
        albumId: 'copa',
        progressPercentage: 81.48,
        counts: { ...COPA.counts, duplicateCards: 8 },
      },
    });
    expect(await within(tile).findByLabelText('Qtd: 2')).toHaveTextContent('2');
    expect(within(tile).getByText('1 REPETIDA')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Repetidas 8' })).toBeInTheDocument();
  });

  it('CA4: com a API fora do ar, mostra a mensagem de erro e a quantidade anterior continua', async () => {
    mocked.setQuantity.mockRejectedValue(
      new ApiError({
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Não foi possível conectar ao servidor. Tente novamente.',
      }),
    );
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 1' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Aumentar a quantidade' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível conectar ao servidor. Tente novamente.',
    );
    expect(within(tile).getByLabelText('Qtd: 1')).toHaveTextContent('1');
    expect(within(tile).getByText('NO ÁLBUM')).toBeInTheDocument();
  });
});

describe('AlbumDetailPage — remover a carta (CCD018)', () => {
  const answer = (cardId: string, holding: CardHolding, counts: AlbumCardCounts = COPA.counts) => {
    savedHoldings.set(cardId, holding);
    return Promise.resolve({
      card: { cardId, ...holding },
      album: { albumId: 'copa', progressPercentage: 0, counts },
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    savedHoldings.clear();
    savedHoldings.set('carta-2', { status: 'DUPLICATE', quantity: 3 });
    savedHoldings.set('carta-3', { status: 'DUPLICATE', quantity: 2 });
    mocked.get.mockResolvedValue(COPA);
    mocked.cards.mockImplementation((albumId, filter, current) =>
      Promise.resolve(cardsFor(albumId, filter, current)),
    );
  });

  it('CA1: o "−" em "Qtd: 3" grava 2 e a carta mostra "Qtd: 2"', async () => {
    mocked.decrement.mockImplementation((cardId: string) =>
      answer(cardId, { status: 'DUPLICATE', quantity: 2 }),
    );
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 2' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Diminuir a quantidade' }));

    expect(mocked.decrement).toHaveBeenCalledWith('carta-2');
    expect(await within(tile).findByLabelText('Qtd: 2')).toHaveTextContent('2');
  });

  it('CA9: o "−" na repetida de 2 deixa "Qtd: 1" e o selo "NO ÁLBUM"', async () => {
    mocked.decrement.mockImplementation((cardId: string) =>
      answer(cardId, { status: 'OWNED', quantity: 1 }),
    );
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 3' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Diminuir a quantidade' }));

    expect(await within(tile).findByText('NO ÁLBUM')).toBeInTheDocument();
    expect(within(tile).getByLabelText('Qtd: 1')).toHaveTextContent('1');
  });

  it('CA8: a lixeira e "Cancelar" mantêm as 3 unidades, sem chamar a API', async () => {
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 2' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Remover da coleção' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Remover Carta 2 da sua coleção?',
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(mocked.remove).not.toHaveBeenCalled();
    expect(within(tile).getByLabelText('Qtd: 3')).toHaveTextContent('3');
  });

  it('CA3 e CA8: a lixeira confirmada com "Remover carta" deixa a carta "FALTANDO" com 0', async () => {
    mocked.remove.mockImplementation((cardId: string) =>
      answer(
        cardId,
        { status: 'MISSING', quantity: 0 },
        { ...COPA.counts, owned: 43, missing: 11 },
      ),
    );
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 2' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Remover da coleção' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Remover Carta 2 da sua coleção?',
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover carta' }));

    expect(mocked.remove).toHaveBeenCalledWith('carta-2');
    expect(await within(tile).findByText('FALTANDO')).toBeInTheDocument();
    expect(within(tile).getByLabelText('Qtd: 0')).toHaveTextContent('0');
    expect(within(tile).getByRole('button', { name: 'Remover da coleção' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Faltantes 11' })).toBeInTheDocument();
  });

  it('CA6: com a API fora do ar, o "−" mostra a mensagem de erro e a quantidade continua', async () => {
    mocked.decrement.mockRejectedValue(
      new ApiError({
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Não foi possível conectar ao servidor. Tente novamente.',
      }),
    );
    renderPage();
    const tile = await screen.findByRole('article', { name: 'Carta 2' });

    await userEvent.click(within(tile).getByRole('button', { name: 'Diminuir a quantidade' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível conectar ao servidor. Tente novamente.',
    );
    expect(within(tile).getByLabelText('Qtd: 3')).toHaveTextContent('3');
  });
});
