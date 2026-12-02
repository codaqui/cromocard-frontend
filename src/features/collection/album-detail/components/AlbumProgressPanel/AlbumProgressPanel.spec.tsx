import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { albumProgressOf } from '../../album-detail.progress';
import { AlbumProgressPanel } from './AlbumProgressPanel';

function renderPanel(totalCards: number, owned: number) {
  render(<AlbumProgressPanel progress={albumProgressOf(totalCards, { owned })} />);
  return screen.getByRole('region', { name: 'Progresso do álbum' });
}

describe('AlbumProgressPanel', () => {
  it('CA1: 44 de 54 mostra 81% Concluído, a barra em 44/54 e as 10 que faltam', () => {
    const panel = renderPanel(54, 44);

    expect(panel).toHaveTextContent('Progresso do Álbum: 81% Concluído');
    expect(panel).toHaveTextContent('44 de 54 cartas colecionadas (Faltam apenas 10 cartas)');
    const bar = screen.getByRole('progressbar', { name: 'Progresso do álbum' });
    expect(bar).toHaveAttribute('value', '44');
    expect(bar).toHaveAttribute('max', '54');
    expect(bar).toHaveAttribute('aria-valuetext', '81% Concluído');
  });

  it('CA5: sem nenhuma possuída, 0%, a barra vazia e "0 de 54 cartas colecionadas"', () => {
    const panel = renderPanel(54, 0);

    expect(panel).toHaveTextContent('0% Concluído');
    expect(panel).toHaveTextContent('0 de 54 cartas colecionadas (Faltam apenas 54 cartas)');
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '0');
  });

  it('R2: com mais possuídas que o total, a barra fica cheia sem passar do máximo', () => {
    renderPanel(2, 3);

    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '2');
    expect(screen.getByRole('region')).toHaveTextContent('100% Concluído');
  });

  it('CA4: álbum sem total de cartas mostra "Progresso indisponível", sem barra e sem percentual', () => {
    const panel = renderPanel(0, 3);

    expect(panel).toHaveTextContent('Progresso indisponível');
    expect(panel).not.toHaveTextContent('%');
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
