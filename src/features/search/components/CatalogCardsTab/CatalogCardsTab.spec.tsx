import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { searchApi } from '../../search.api';
import type { CatalogCard, CatalogFilters } from '../../search.types';
import { CatalogCardsTab } from './CatalogCardsTab';

vi.mock('../../search.api', () => ({
  searchApi: {
    cards: vi.fn(),
    albums: vi.fn(),
    categories: vi.fn(),
    rarities: vi.fn(),
    languages: vi.fn(),
  },
}));

const mocked = vi.mocked(searchApi);

const card = (id: string, name: string): CatalogCard => ({
  id,
  name,
  number: '10',
  frontImageUrl: null,
  album: { id: 'copa', title: 'Copa do Mundo 2026' },
  rarity: { id: 'lendaria', name: 'Lendária' },
});

const page = (data: CatalogCard[], current = 1, total = data.length) => ({
  data,
  meta: { page: current, pageSize: 8, total, totalPages: Math.ceil(total / 8) },
});

function Harness({ initial }: { initial: CatalogFilters }) {
  const [filters, setFilters] = useState(initial);
  return <CatalogCardsTab filters={filters} onChange={setFilters} />;
}

const renderTab = (initial: CatalogFilters = { q: 'lionel' }) =>
  renderWithProviders({
    routes: [{ path: '/', element: <Harness initial={initial} /> }],
    initialPath: '/',
  });

describe('CatalogCardsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.cards.mockResolvedValue(
      page([card('messi', 'Lionel Messi'), card('scaloni', 'Lionel Scaloni')]),
    );
    mocked.albums.mockResolvedValue({
      data: [{ id: 'copa', title: 'Copa do Mundo 2026' }],
      meta: { page: 1, pageSize: 100, total: 1, totalPages: 1 },
    });
    mocked.categories.mockResolvedValue([
      { id: 'pokemon', name: 'Pokémon' },
      { id: 'futebol', name: 'Futebol' },
    ]);
    mocked.rarities.mockResolvedValue([{ id: 'lendaria', name: 'Lendária' }]);
    mocked.languages.mockResolvedValue([{ id: 'pt', name: 'Português - Brasil' }]);
  });

  it('CA1: lista as cartas com Nº, coleção e raridade', async () => {
    renderTab();

    const list = await screen.findByRole('list', { name: 'Cartas' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getAllByText('Copa do Mundo 2026 • Lendária')).toHaveLength(2);
    expect(within(list).getAllByText('Nº 10')).toHaveLength(2);
  });

  it('CA4: as categorias aparecem na ordem da API, depois de "Todas"', async () => {
    renderTab();

    const select = await screen.findByLabelText('Categoria');
    await screen.findByRole('option', { name: 'Futebol' });
    expect(
      within(select)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Todas', 'Pokémon', 'Futebol']);
  });

  it('CA3, CA5 e CA6: os filtros se somam ao termo', async () => {
    renderTab();

    await screen.findByRole('option', { name: 'Lendária' });
    await userEvent.selectOptions(screen.getByLabelText('Raridade'), 'lendaria');
    await userEvent.selectOptions(screen.getByLabelText('Idioma'), 'pt');

    expect(mocked.cards).toHaveBeenLastCalledWith(
      { q: 'lionel', rarityId: 'lendaria', languageId: 'pt' },
      1,
    );
    await userEvent.selectOptions(screen.getByLabelText('Idioma'), '');
    expect(mocked.cards).toHaveBeenLastCalledWith({ q: 'lionel', rarityId: 'lendaria' }, 1);
  });

  it('CA2: o campo busca pelo número e ignora termo com 1 caractere', async () => {
    renderTab();
    const field = await screen.findByRole('searchbox', {
      name: 'Buscar carta pelo nome ou número',
    });

    await userEvent.clear(field);
    await userEvent.type(field, '1{Enter}');
    expect(mocked.cards).not.toHaveBeenCalledWith({ q: '1' }, 1);

    await userEvent.type(field, '0{Enter}');
    expect(mocked.cards).toHaveBeenLastCalledWith({ q: '10' }, 1);
  });

  it('CA8 e CCD023 CA14: sem correspondência mostra a mensagem e o link de solicitar', async () => {
    mocked.cards.mockResolvedValue(page([]));
    renderTab();

    expect(
      await screen.findByText('Nenhuma carta encontrada com os termos informados'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Solicitar cadastro da carta →' })).toHaveAttribute(
      'href',
      '/cartas/solicitar',
    );
  });

  it('carrega mais 8 cartas e mostra o erro', async () => {
    mocked.cards.mockResolvedValueOnce(page([card('messi', 'Lionel Messi')], 1, 9));
    mocked.cards.mockResolvedValueOnce(page([card('scaloni', 'Lionel Scaloni')], 2, 9));
    renderTab();

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }));
    expect(await screen.findByText('Lionel Scaloni')).toBeInTheDocument();

    mocked.cards.mockRejectedValue(new Error('falhou'));
    await userEvent.selectOptions(screen.getByLabelText('Coleção'), 'copa');
    expect(await screen.findByText('Não foi possível carregar a busca.')).toBeInTheDocument();
  });

  it('sem termo, filtra só pela coleção e mostra o carregando do próximo lote', async () => {
    mocked.cards.mockResolvedValueOnce(page([card('messi', 'Lionel Messi')], 1, 9));
    mocked.cards.mockReturnValueOnce(new Promise(() => undefined));
    renderTab({ albumId: 'copa' });

    expect(
      await screen.findByRole('searchbox', { name: 'Buscar carta pelo nome ou número' }),
    ).toHaveValue('');
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }));
    expect(await screen.findByRole('button', { name: 'Carregando mais…' })).toBeDisabled();
    expect(mocked.cards).toHaveBeenCalledWith({ albumId: 'copa' }, 2);
  });
});
