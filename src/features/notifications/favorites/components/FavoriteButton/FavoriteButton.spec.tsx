import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { favoritesApi } from '../../favorites.api';
import { FavoriteButton } from './FavoriteButton';

vi.mock('../../favorites.api', () => ({
  favoritesApi: { cardStatus: vi.fn(), addCard: vi.fn(), removeCard: vi.fn() },
}));

const api = vi.mocked(favoritesApi);
const CARD_ID = 'card-messi';
const customer: AuthenticatedUser = { id: 'u1', role: 'CUSTOMER' };

function renderButton(user: AuthenticatedUser | null = customer) {
  renderWithProviders({
    user,
    initialPath: `/cartas/${CARD_ID}`,
    routes: [
      { path: '/cartas/:id', element: <FavoriteButton cardId={CARD_ID} /> },
      { path: '/login', element: <p>Tela de login</p> },
    ],
  });
}

const button = (name: string | RegExp) => screen.findByRole('button', { name });

describe('FavoriteButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.cardStatus.mockResolvedValue({ favorited: false });
    api.addCard.mockResolvedValue({ favorited: true });
    api.removeCard.mockResolvedValue();
  });

  it('CA1: favorita a carta, mostra "♥ Favoritada" e confirma', async () => {
    renderButton();

    await userEvent.click(await button('Favoritar'));

    expect(api.addCard).toHaveBeenCalledWith(CARD_ID);
    expect(await button('Favoritada')).toHaveTextContent('♥ Favoritada');
    expect(await screen.findByText('Carta adicionada aos favoritos.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText('Carta adicionada aos favoritos.')).not.toBeInTheDocument();
  });

  it('CA2: numa carta favoritada, remove o favorito e o botão volta a "Favoritar"', async () => {
    api.cardStatus.mockResolvedValue({ favorited: true });
    renderButton();

    await userEvent.click(await button('Favoritada'));

    expect(api.removeCard).toHaveBeenCalledWith(CARD_ID);
    expect(await button('Favoritar')).toBeVisible();
    expect(await screen.findByText('Carta removida dos favoritos.')).toBeVisible();
  });

  it('CA4: carta que deixou de estar disponível mostra o aviso e continua sem favoritar', async () => {
    api.addCard.mockRejectedValue(
      new ApiError({ status: 404, code: 'CARD_NOT_FOUND', message: 'Carta não encontrada' }),
    );
    renderButton();

    await userEvent.click(await button('Favoritar'));

    expect(
      await screen.findByText('Esta carta não está disponível para ser favoritada.'),
    ).toBeVisible();
    expect(await button('Favoritar')).toBeVisible();
  });

  it('avisa quando a API falha por outro motivo', async () => {
    api.addCard.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderButton();

    await userEvent.click(await button('Favoritar'));

    expect(
      await screen.findByText('Não foi possível atualizar os favoritos. Tente de novo.'),
    ).toBeVisible();
  });

  it('CA5: o visitante vê "Entre para continuar" e não chama a API', async () => {
    renderButton(null);

    await userEvent.click(await button('Favoritar'));

    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Entrar com e-mail e senha' })).toHaveAttribute(
      'href',
      expect.stringContaining(encodeURIComponent(`/cartas/${CARD_ID}`)),
    );
    expect(api.cardStatus).not.toHaveBeenCalled();
    expect(api.addCard).not.toHaveBeenCalled();
  });

  it('o administrador não vê o botão nem consulta o estado do favorito', () => {
    renderButton({ id: 'admin', role: 'ADMIN' });

    expect(screen.queryByRole('button', { name: 'Favoritar' })).not.toBeInTheDocument();
    expect(api.cardStatus).not.toHaveBeenCalled();
  });
});
