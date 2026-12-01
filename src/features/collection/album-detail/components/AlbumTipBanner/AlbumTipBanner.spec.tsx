import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AlbumTipBanner } from './AlbumTipBanner';

describe('AlbumTipBanner', () => {
  it('R12: mostra a dica e "Comprar Faltantes" leva à rota do marketplace em construção', async () => {
    renderWithProviders({
      routes: [
        { path: paths.albumDetail, element: <AlbumTipBanner albumId="copa" /> },
        { path: paths.albumBuyMissing, element: <h1>Comprar faltantes</h1> },
      ],
      initialPath: '/albuns/copa',
    });

    expect(
      screen.getByRole('heading', { name: 'Dica: marque cada carta do álbum' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/o progresso do álbum é recalculado na hora/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Comprar Faltantes' }));

    expect(await screen.findByRole('heading', { name: 'Comprar faltantes' })).toBeInTheDocument();
  });
});
