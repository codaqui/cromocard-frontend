import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CardSearchResult } from '@/features/collection';
import { api } from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AddCardToCollectionModal } from './AddCardToCollectionModal';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const result = (id: string, name: string, title: string): CardSearchResult => ({
  id,
  name,
  number: '09',
  variant: null,
  frontImageUrl: null,
  album: { id: `album-${id}`, title },
  inCollection: null,
});

const RESULTS = [
  result('1', 'Kylian Mbappé', 'Copa do Mundo 2026'),
  {
    ...result('3', 'Kylian Mbappé Jr', 'Copa do Mundo 2022'),
    inCollection: { status: 'OWNED', quantity: 1 },
  },
] satisfies CardSearchResult[];

const apiMock = vi.mocked(api);

async function openWithResults() {
  renderWithProviders({
    routes: [
      { path: '/', element: <AddCardToCollectionModal open onClose={vi.fn()} albumId="album-1" /> },
    ],
    initialPath: '/',
  });
  const user = userEvent.setup();
  await user.type(
    screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou pelo número' }),
    'mbappé',
  );
  return { user, list: await screen.findByRole('list', { name: 'Cartas encontradas' }) };
}

describe('AddCardToCollectionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockResolvedValue(RESULTS);
  });

  it('CA1: "Adicionar" grava a carta, o resultado ganha o selo e a tela avisa', async () => {
    apiMock.post.mockResolvedValue({
      card: { cardId: '1', status: 'OWNED', quantity: 1 },
      album: null,
    });
    const { user, list } = await openWithResults();

    await user.click(
      within(list).getByRole('button', { name: 'Adicionar Kylian Mbappé à coleção' }),
    );

    expect(apiMock.post.mock.calls).toEqual([['/collections/me/cards', { cardId: '1' }]]);
    expect(await screen.findByText('Carta adicionada à sua coleção')).toBeVisible();
    expect(within(list).getAllByText('Já está na coleção')).toHaveLength(2);
    expect(within(list).queryByRole('button', { name: /^Adicionar/ })).not.toBeInTheDocument();
  });

  it('CA3: a carta que já está na coleção vem com o selo, sem "Adicionar"', async () => {
    const { list } = await openWithResults();

    const row = within(list).getByText('Kylian Mbappé Jr').closest('li') as HTMLElement;
    expect(within(row).getByText('Já está na coleção')).toBeVisible();
    expect(within(row).queryByRole('button', { name: /^Adicionar/ })).not.toBeInTheDocument();
  });

  it('L12: se adicionar falha, a tela mostra o aviso de erro e a carta continua sem o selo', async () => {
    apiMock.post.mockRejectedValue(new Error('rede'));
    const { user, list } = await openWithResults();

    await user.click(
      within(list).getByRole('button', { name: 'Adicionar Kylian Mbappé à coleção' }),
    );

    expect(
      await screen.findByText(
        'Não foi possível adicionar a carta. Verifique a conexão e tente novamente.',
      ),
    ).toBeVisible();
    expect(
      within(list).getByRole('button', { name: 'Adicionar Kylian Mbappé à coleção' }),
    ).toBeEnabled();
  });
});
