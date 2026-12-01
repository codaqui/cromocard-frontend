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

  it('CA9: sem álbuns, "Cartas que possuo" mostra "0 cartas", sem a contagem da semana, como no frame 1160-29088', () => {
    render(
      <AlbumsIndicators
        summary={{
          activeAlbums: 0,
          cards: { total: 0, owned: 0, missing: 0, extraCopies: 0 },
          ownedLast7Days: 0,
        }}
      />,
    );

    const owned = screen.getByRole('region', { name: 'Cartas que possuo' });
    expect(owned).toHaveTextContent('Cartas que possuo0 cartas');
    expect(owned).not.toHaveTextContent('esta semana');
  });
});
