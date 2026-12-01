import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { UserRole } from '@/types/authenticated-user';

import { collectionApi } from '../../collection.api';
import type { CollectionCardItem, CollectionCardsMeta } from '../../collection.types';
import { CollectionCardsGrid } from './CollectionCardsGrid';

vi.mock('../../collection.api', () => ({ collectionApi: { listCards: vi.fn() } }));

const listCards = vi.mocked(collectionApi.listCards);

function card(cardId: string, overrides: Partial<CollectionCardItem> = {}): CollectionCardItem {
  return {
    cardId,
    name: `Carta ${cardId}`,
    frontImageUrl: null,
    album: { id: 'album-1', title: 'Copa 2026' },
    category: { id: 'futebol', name: 'Futebol' },
    status: 'OWNED',
    quantity: 1,
    averagePrice: '100.00',
    lowestListingPrice: null,
    ...overrides,
  };
}

function pageOf(cards: CollectionCardItem[], meta: Partial<CollectionCardsMeta> = {}) {
  return {
    data: cards,
    meta: {
      page: 1,
      pageSize: 8,
      total: cards.length,
      totalPages: 1,
      counts: { all: 10, owned: 7, missing: 3, duplicateCards: 1 },
      categories: [{ id: 'futebol', name: 'Futebol' }],
      ...meta,
    },
  };
}

function renderGrid(role: UserRole = 'CUSTOMER') {
  renderWithProviders({
    routes: [{ path: '/', element: <CollectionCardsGrid /> }],
    initialPath: '/',
    user: { id: 'user-1', role },
  });
}

function lastParams() {
  return listCards.mock.lastCall?.[0];
}

beforeEach(() => {
  listCards.mockReset();
});

describe('CollectionCardsGrid', () => {
  it('CA4: mostra as abas com a contagem e as cartas da primeira página', async () => {
    listCards.mockResolvedValue(pageOf([card('c1'), card('c2', { status: 'MISSING' })]));
    renderGrid();

    expect(await screen.findByRole('article', { name: 'Carta c1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todas (10)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Faltantes (3)' })).toBeInTheDocument();
    expect(lastParams()).toEqual({ pageSize: 8, page: 1 });
  });

  it('R8: a aba, a categoria e a busca filtram e voltam para a primeira página', async () => {
    listCards.mockResolvedValue(pageOf([card('c1')], { totalPages: 2 }));
    renderGrid();

    await userEvent.click(await screen.findByRole('button', { name: 'Próximo' }));
    await waitFor(() => expect(lastParams()?.page).toBe(2));
    await userEvent.click(screen.getByRole('button', { name: 'Repetidas (1)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Futebol' }));
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar carta na coleção' }),
      'messi',
    );

    await waitFor(() =>
      expect(lastParams()).toEqual({
        pageSize: 8,
        page: 1,
        status: 'DUPLICATE',
        categoryId: 'futebol',
        q: 'messi',
      }),
    );
  });

  it('R14: o vendedor vê "Anunciar repetida" na carta repetida', async () => {
    listCards.mockResolvedValue(pageOf([card('c1', { status: 'DUPLICATE', quantity: 2 })]));
    renderGrid('SELLER');

    expect(await screen.findByRole('link', { name: 'Anunciar repetida' })).toBeInTheDocument();
  });

  it('CA11: a busca sem carta na coleção mostra "Nenhuma carta encontrada" no lugar da grade', async () => {
    listCards.mockImplementation(({ q }) => Promise.resolve(pageOf(q ? [] : [card('c1')])));
    renderGrid();

    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Buscar carta na coleção' }),
      'zzz',
    );

    expect(await screen.findByText('Nenhuma carta encontrada')).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Carta c1' })).not.toBeInTheDocument();
  });

  it('R10: erro da API mostra a mensagem', async () => {
    listCards.mockRejectedValue(
      new ApiError({ status: 500, code: 'X', message: 'Falhou a coleção' }),
    );
    renderGrid();

    expect(await screen.findByText('Falhou a coleção')).toBeInTheDocument();
  });
});
