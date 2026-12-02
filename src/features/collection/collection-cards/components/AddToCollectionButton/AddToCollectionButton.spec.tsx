import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { AddToCollectionButton } from './AddToCollectionButton';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const apiMock = vi.mocked(api);
const CARD_ID = 'carta-10';
const customer: AuthenticatedUser = { id: 'u1', role: 'CUSTOMER' };

const holding = (status: string, quantity: number) => ({ cardId: CARD_ID, status, quantity });

function renderButton(user: AuthenticatedUser | null) {
  renderWithProviders({
    user,
    routes: [{ path: '/', element: <AddToCollectionButton cardId={CARD_ID} /> }],
    initialPath: '/',
  });
  return userEvent.setup();
}

describe('AddToCollectionButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockResolvedValue(holding('MISSING', 0));
  });

  it('CA2: o cliente adiciona a carta e o botão vira "Na coleção", desabilitado', async () => {
    apiMock.post.mockResolvedValue({ card: holding('OWNED', 1), album: null });
    const user = renderButton(customer);

    await user.click(await screen.findByRole('button', { name: 'Adicionar à coleção' }));

    expect(apiMock.post.mock.calls).toEqual([
      ['/collections/me/cards', { cardId: CARD_ID, quantity: 1 }],
    ]);
    expect(await screen.findByRole('button', { name: 'Na coleção' })).toBeDisabled();
    expect(screen.getByText('Carta adicionada à sua coleção')).toBeVisible();
  });

  it('CA12: a carta já na coleção mostra "Na coleção", desabilitado', async () => {
    apiMock.get.mockResolvedValue(holding('DUPLICATE', 3));
    renderButton({ id: 'u2', role: 'SELLER' });

    expect(await screen.findByRole('button', { name: 'Na coleção' })).toBeDisabled();
    expect(apiMock.get.mock.calls).toEqual([[`/collections/me/cards/${CARD_ID}`]]);
  });

  it('R12: enquanto o estado da carta não chega, o botão fica desabilitado', () => {
    apiMock.get.mockReturnValue(new Promise(() => undefined));
    renderButton(customer);

    expect(screen.getByRole('button', { name: 'Adicionar à coleção' })).toBeDisabled();
  });

  it('R2: enquanto grava, o botão fica desabilitado', async () => {
    apiMock.post.mockReturnValue(new Promise(() => undefined));
    const user = renderButton(customer);

    await user.click(await screen.findByRole('button', { name: 'Adicionar à coleção' }));

    expect(screen.getByRole('button', { name: 'Adicionar à coleção' })).toBeDisabled();
  });

  it('L12: se adicionar falha, avisa e o botão continua "Adicionar à coleção"', async () => {
    apiMock.post.mockRejectedValue(new Error('rede'));
    const user = renderButton(customer);

    await user.click(await screen.findByRole('button', { name: 'Adicionar à coleção' }));

    expect(
      await screen.findByText(
        'Não foi possível adicionar a carta. Verifique a conexão e tente novamente.',
      ),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText(/Não foi possível adicionar/)).not.toBeInTheDocument();
  });

  it('CCD030 CA5: o visitante abre o modal de entrar, sem chamar a coleção', async () => {
    const user = renderButton(null);

    await user.click(screen.getByRole('button', { name: 'Adicionar à coleção' }));

    expect(screen.getByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(apiMock.get.mock.calls).toEqual([]);
  });

  it('L11: o administrador não vê o botão', () => {
    renderButton({ id: 'admin', role: 'ADMIN' });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(apiMock.get.mock.calls).toEqual([]);
  });
});
