import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CardSearchResult } from '@/features/collection';
import { api } from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AddCardToCollectionModal } from './AddCardToCollectionModal';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));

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
const added = (cardId: string, status: string, quantity: number) => ({
  card: { cardId, status, quantity },
  album: null,
});

function renderModal() {
  renderWithProviders({
    routes: [
      { path: '/', element: <AddCardToCollectionModal open onClose={vi.fn()} albumId="album-1" /> },
      { path: '/cartas/solicitar', element: <p>Solicitar cadastro</p> },
    ],
    initialPath: '/',
  });
  return userEvent.setup();
}

async function openWithResults() {
  const user = renderModal();
  const search = screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou pelo número' });
  await user.type(search, 'mbappé');
  return { user, list: await screen.findByRole('list', { name: 'Cartas encontradas' }) };
}

const rowOf = (list: HTMLElement, name: string) =>
  within(list).getByText(name).closest('li') as HTMLElement;

describe('AddCardToCollectionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockResolvedValue(RESULTS);
  });

  it('CA1 e CA9: com a quantidade 2, grava as 2 unidades, o resultado ganha o selo e a tela avisa', async () => {
    apiMock.post.mockResolvedValue(added('1', 'DUPLICATE', 2));
    const { user, list } = await openWithResults();
    const row = rowOf(list, 'Kylian Mbappé');

    await user.clear(within(row).getByRole('textbox'));
    await user.type(within(row).getByRole('textbox'), '2');
    await user.click(within(row).getByRole('button', { name: /^Adicionar/ }));

    expect(apiMock.post.mock.calls).toEqual([
      ['/collections/me/cards', { cardId: '1', quantity: 2 }],
    ]);
    expect(await screen.findByText('Carta adicionada à sua coleção')).toBeVisible();
    expect(within(list).getAllByText('Já está na coleção')).toHaveLength(2);
  });

  it('CA9: a quantidade 0 não é salva', async () => {
    const { user, list } = await openWithResults();
    const row = rowOf(list, 'Kylian Mbappé');

    await user.clear(within(row).getByRole('textbox'));
    await user.type(within(row).getByRole('textbox'), '0');
    await user.click(within(row).getByRole('button', { name: /^Adicionar/ }));

    expect(within(row).getByRole('alert')).toHaveTextContent(
      'Informe um número inteiro de 1 a 999.',
    );
    expect(apiMock.post.mock.calls).toEqual([]);
  });

  it('CA10: "Atualizar quantidade" salva 2 e a tela avisa "Quantidade atualizada para 2"', async () => {
    apiMock.patch.mockResolvedValue(added('3', 'DUPLICATE', 2));
    const { user, list } = await openWithResults();
    const row = rowOf(list, 'Kylian Mbappé Jr');

    await user.click(within(row).getByRole('button', { name: /^Atualizar quantidade/ }));
    await user.clear(within(row).getByRole('textbox'));
    await user.type(within(row).getByRole('textbox'), '2');
    await user.click(within(row).getByRole('button', { name: 'Salvar' }));

    expect(apiMock.patch.mock.calls).toEqual([['/collections/me/cards/3', { quantity: 2 }]]);
    expect(await screen.findByText('Quantidade atualizada para 2')).toBeVisible();
  });

  it('L10: se atualizar falha, a tela mostra o aviso de erro', async () => {
    apiMock.patch.mockRejectedValue(new Error('rede'));
    const { user, list } = await openWithResults();
    const row = rowOf(list, 'Kylian Mbappé Jr');

    await user.click(within(row).getByRole('button', { name: /^Atualizar quantidade/ }));
    await user.click(within(row).getByRole('button', { name: 'Salvar' }));

    expect(
      await screen.findByText(
        'Não foi possível atualizar a quantidade. Verifique a conexão e tente novamente.',
      ),
    ).toBeVisible();
  });

  it('CCD022 L12: se adicionar falha, a tela mostra o aviso de erro e a carta continua sem o selo', async () => {
    apiMock.post.mockRejectedValue(new Error('rede'));
    const { user, list } = await openWithResults();
    const row = rowOf(list, 'Kylian Mbappé');

    await user.click(within(row).getByRole('button', { name: /^Adicionar/ }));

    expect(
      await screen.findByText(
        'Não foi possível adicionar a carta. Verifique a conexão e tente novamente.',
      ),
    ).toBeVisible();
    expect(within(row).getByRole('button', { name: /^Adicionar/ })).toBeEnabled();
  });

  it('CA3: sem resultado, "Solicitar cadastro da carta" leva ao formulário da CCD023', async () => {
    apiMock.get.mockResolvedValue([]);
    const user = renderModal();
    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou pelo número' }),
      'pelé',
    );

    expect(
      await screen.findByText('Nenhuma carta encontrada com os termos informados'),
    ).toBeVisible();
    const [emptyLink] = screen.getAllByRole('link', { name: 'Solicitar cadastro da carta →' });
    await user.click(emptyLink!);

    expect(await screen.findByText('Solicitar cadastro')).toBeVisible();
  });
});
