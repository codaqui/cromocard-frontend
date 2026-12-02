import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { FeaturedAlbum } from './FeaturedAlbum';

describe('FeaturedAlbum', () => {
  it('R12: mostra o álbum, a barra de progresso e abre o álbum', () => {
    render(
      <MemoryRouter>
        <FeaturedAlbum
          album={{
            albumId: 'album-1',
            title: 'Copa do Mundo 2026',
            coverUrl: null,
            ownedCards: 44,
            totalCards: 54,
            progressPercentage: 81.48,
          }}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Álbum em destaque: Copa do Mundo 2026' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '81.48');
    expect(screen.getByText('44 de 54 cartas • 81% completo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir álbum' })).toHaveAttribute(
      'href',
      '/albuns/album-1',
    );
  });
});
