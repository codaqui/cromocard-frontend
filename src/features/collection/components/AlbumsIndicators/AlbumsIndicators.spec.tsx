import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AlbumsIndicators } from './AlbumsIndicators';

const summary = {
  activeAlbums: 4,
  cards: { total: 264, owned: 184, missing: 80, extraCopies: 28 },
  ownedLast7Days: 18,
};

describe('AlbumsIndicators', () => {
  it('CA10: mostra álbuns, possuo de total com "+n esta semana", faltantes e repetidas', () => {
    render(<AlbumsIndicators summary={summary} />);

    expect(screen.getByRole('region', { name: 'Álbuns' })).toHaveTextContent(
      'Álbuns4 coleçõesna sua coleção',
    );
    expect(screen.getByRole('region', { name: 'Cartas que possuo' })).toHaveTextContent(
      'Cartas que possuo184 de 264+18 esta semana',
    );
    expect(screen.getByRole('region', { name: 'Cartas faltantes' })).toHaveTextContent(
      '80 para fechar',
    );
    expect(screen.getByRole('region', { name: 'Repetidas' })).toHaveTextContent('28 unidades');
  });
});
