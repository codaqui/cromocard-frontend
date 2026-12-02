import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { aFavoriteAlbum } from '../../favorites.fixtures';
import type { FavoriteAlbum } from '../../favorites.types';
import { FavoriteAlbumItem } from './FavoriteAlbumItem';

const copa = aFavoriteAlbum('copa', 'Copa do Mundo 2026', {
  ownedCards: 412,
  totalCards: 680,
  percentage: 60.59,
});

function renderItem(favorite: FavoriteAlbum, isRemoving = false) {
  const onRemove = vi.fn();
  const router = renderWithProviders({
    initialPath: '/favoritos/albuns',
    routes: [
      {
        path: '/favoritos/albuns',
        element: (
          <ul>
            <FavoriteAlbumItem favorite={favorite} isRemoving={isRemoving} onRemove={onRemove} />
          </ul>
        ),
      },
      { path: '/catalogo/albuns/:id', element: <p>Página do álbum</p> },
      { path: '/albuns/:albumId', element: <p>Álbum na coleção</p> },
    ],
  });
  return { onRemove, router, item: () => screen.getByRole('listitem') };
}

describe('FavoriteAlbumItem', () => {
  it('CA6: mostra capa, título, editora, total e o progresso da coleção', () => {
    const { item } = renderItem(copa);

    expect(within(item()).getByText('Copa do Mundo 2026')).toBeVisible();
    expect(within(item()).getByText('Panini • 680 cartas')).toBeVisible();
    expect(within(item()).getByText('412 / 680 cartas')).toBeVisible();
    expect(within(item()).getByText('61%')).toBeVisible();
    expect(within(item()).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '61');
    expect(item().querySelector('img')).toHaveAttribute('src', 'https://cdn/copa.png');
  });

  it('CA6: "Abrir álbum" leva à página pública do álbum (CCD002)', async () => {
    const { router } = renderItem(copa);

    await userEvent.click(screen.getByRole('link', { name: 'Abrir álbum' }));

    expect(router.state.location.pathname).toBe('/catalogo/albuns/copa');
  });

  it('CA6: "Faltantes" leva ao detalhe do álbum na coleção (CCD013)', async () => {
    const { router } = renderItem(copa);

    await userEvent.click(screen.getByRole('link', { name: 'Faltantes' }));

    expect(router.state.location.pathname).toBe('/albuns/copa');
  });

  it('CA6: fora da coleção, não mostra o progresso nem "Faltantes"', () => {
    const { item } = renderItem({
      ...aFavoriteAlbum('euro', 'Euro 2024'),
      album: { id: 'euro', title: 'Euro 2024', publisher: null, totalCards: 1, coverUrl: null },
    });

    expect(within(item()).getByText('1 carta')).toBeVisible();
    expect(within(item()).queryByRole('progressbar')).not.toBeInTheDocument();
    expect(within(item()).queryByRole('link', { name: 'Faltantes' })).not.toBeInTheDocument();
    expect(within(item()).getByRole('link', { name: 'Abrir álbum' })).toBeVisible();
    expect(item().querySelector('img')).not.toBeInTheDocument();
  });

  it('CA10: o ♥ pede a remoção e fica desabilitado enquanto remove', async () => {
    const { onRemove } = renderItem(copa);

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover Copa do Mundo 2026 dos favoritos' }),
    );

    expect(onRemove).toHaveBeenCalledWith(copa);
  });

  it('desabilita o ♥ durante a remoção', () => {
    renderItem(copa, true);

    expect(
      screen.getByRole('button', { name: 'Remover Copa do Mundo 2026 dos favoritos' }),
    ).toBeDisabled();
  });
});
