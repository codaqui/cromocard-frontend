import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { favoritesApi } from '../../favorites.api';
import type { FavoriteTarget } from '../../favorites.types';
import { FavoriteButton } from './FavoriteButton';

vi.mock('../../favorites.api', () => ({
  favoritesApi: { status: vi.fn(), add: vi.fn(), remove: vi.fn() },
}));

const api = vi.mocked(favoritesApi);
const CARD_ID = 'card-messi';
const ALBUM_ID = 'album-destinos';
const customer: AuthenticatedUser = { id: 'u1', role: 'CUSTOMER' };

function renderButton(target: FavoriteTarget, id: string, user: AuthenticatedUser | null) {
  renderWithProviders({
    user,
    initialPath: `/pagina/${id}`,
    routes: [
      { path: '/pagina/:id', element: <FavoriteButton target={target} id={id} /> },
      { path: '/login', element: <p>Tela de login</p> },
    ],
  });
}

const renderCard = (user: AuthenticatedUser | null = customer) =>
  renderButton('cards', CARD_ID, user);
const renderAlbum = (user: AuthenticatedUser | null = customer) =>
  renderButton('albums', ALBUM_ID, user);

const button = (name: string | RegExp) => screen.findByRole('button', { name });

beforeEach(() => {
  vi.clearAllMocks();
  api.status.mockResolvedValue({ favorited: false });
  api.add.mockResolvedValue({ favorited: true });
  api.remove.mockResolvedValue();
});

describe('FavoriteButton da carta (CCD056)', () => {
  it('CA1: favorita a carta, mostra "♥ Favoritada" e confirma', async () => {
    renderCard();

    await userEvent.click(await button('Favoritar'));

    expect(api.status).toHaveBeenCalledWith('cards', CARD_ID);
    expect(api.add).toHaveBeenCalledWith('cards', CARD_ID);
    expect(await button('Favoritada')).toHaveTextContent('♥ Favoritada');
    expect(await screen.findByText('Carta adicionada aos favoritos.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText('Carta adicionada aos favoritos.')).not.toBeInTheDocument();
  });

  it('CA2: numa carta favoritada, remove o favorito e o botão volta a "Favoritar"', async () => {
    api.status.mockResolvedValue({ favorited: true });
    renderCard();

    await userEvent.click(await button('Favoritada'));

    expect(api.remove).toHaveBeenCalledWith('cards', CARD_ID);
    expect(await button('Favoritar')).toBeVisible();
    expect(await screen.findByText('Carta removida dos favoritos.')).toBeVisible();
  });

  it('CA4: carta que deixou de estar disponível mostra o aviso e continua sem favoritar', async () => {
    api.add.mockRejectedValue(
      new ApiError({ status: 404, code: 'CARD_NOT_FOUND', message: 'Carta não encontrada' }),
    );
    renderCard();

    await userEvent.click(await button('Favoritar'));

    expect(
      await screen.findByText('Esta carta não está disponível para ser favoritada.'),
    ).toBeVisible();
    expect(await button('Favoritar')).toBeVisible();
  });

  it('avisa quando a API falha por outro motivo', async () => {
    api.add.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderCard();

    await userEvent.click(await button('Favoritar'));

    expect(
      await screen.findByText('Não foi possível atualizar os favoritos. Tente de novo.'),
    ).toBeVisible();
  });

  it('CA5: o visitante vê "Entre para continuar" e não chama a API', async () => {
    renderCard(null);

    await userEvent.click(await button('Favoritar'));

    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Entrar com e-mail e senha' })).toHaveAttribute(
      'href',
      expect.stringContaining(encodeURIComponent(`/pagina/${CARD_ID}`)),
    );
    expect(api.status).not.toHaveBeenCalled();
    expect(api.add).not.toHaveBeenCalled();
  });
});

describe('FavoriteButton do álbum (CCD055)', () => {
  it('CA1: favorita o álbum, mostra "♥ Favoritado" e confirma', async () => {
    renderAlbum();

    await userEvent.click(await button('Favoritar'));

    expect(api.status).toHaveBeenCalledWith('albums', ALBUM_ID);
    expect(api.add).toHaveBeenCalledWith('albums', ALBUM_ID);
    expect(await button('Favoritado')).toHaveTextContent('♥ Favoritado');
    expect(await screen.findByText('Álbum adicionado aos favoritos.')).toBeVisible();
  });

  it('CA2: num álbum favoritado, remove o favorito e o botão volta a "Favoritar"', async () => {
    api.status.mockResolvedValue({ favorited: true });
    renderAlbum();

    await userEvent.click(await button('Favoritado'));

    expect(api.remove).toHaveBeenCalledWith('albums', ALBUM_ID);
    expect(await button('Favoritar')).toBeVisible();
    expect(await screen.findByText('Álbum removido dos favoritos.')).toBeVisible();
  });

  it('CA4: álbum indisponível (404 ALBUM_NOT_FOUND) mostra o aviso e continua sem favoritar', async () => {
    api.add.mockRejectedValue(
      new ApiError({ status: 404, code: 'ALBUM_NOT_FOUND', message: 'Álbum não encontrado' }),
    );
    renderAlbum();

    await userEvent.click(await button('Favoritar'));

    expect(
      await screen.findByText('Este álbum não está disponível para ser favoritado.'),
    ).toBeVisible();
    expect(await button('Favoritar')).toBeVisible();
  });

  it('CA5: o visitante vê "Entre para continuar" e nada é gravado', async () => {
    renderAlbum(null);

    await userEvent.click(await button('Favoritar'));

    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Entrar com e-mail e senha' })).toHaveAttribute(
      'href',
      expect.stringContaining(encodeURIComponent(`/pagina/${ALBUM_ID}`)),
    );
    expect(api.status).not.toHaveBeenCalled();
    expect(api.add).not.toHaveBeenCalled();
  });
});

describe('FavoriteButton para o administrador', () => {
  const admin: AuthenticatedUser = { id: 'admin', role: 'ADMIN' };

  it('não mostra o botão da carta nem consulta o estado do favorito', () => {
    renderCard(admin);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(api.status).not.toHaveBeenCalled();
  });

  it('não mostra o botão do álbum nem consulta o estado do favorito', () => {
    renderAlbum(admin);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(api.status).not.toHaveBeenCalled();
  });
});
