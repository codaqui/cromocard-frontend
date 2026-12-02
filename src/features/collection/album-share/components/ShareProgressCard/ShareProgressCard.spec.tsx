import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COPA_CARD } from '../../album-share.fixtures';
import { ShareProgressCard } from './ShareProgressCard';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 1, 15, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ShareProgressCard', () => {
  it('CA1: mostra o cartão de 44 de 54 com o colecionador, o percentual e os três totais', () => {
    render(<ShareProgressCard card={COPA_CARD} />);

    const card = screen.getByRole('article', { name: 'Copa do Mundo 2026' });
    for (const text of [
      'ÁLBUM OFICIAL',
      'CromoCard',
      'Colecionador: @elisa.raras',
      '81% Concluído',
      '(44 de 54 cartas)',
      'Faltam 10 cartas para completar',
      '44 no álbum (81%)',
      '10 faltantes',
      '6 repetidas',
    ]) {
      expect(within(card).getByText(text)).toBeInTheDocument();
    }
    expect(within(card).getByRole('progressbar', { name: '81% Concluído' })).toHaveAttribute(
      'value',
      '44',
    );
  });

  it('R14: mostra o valor estimado e os destaques na ordem da API, com número e preço', () => {
    render(<ShareProgressCard card={COPA_CARD} />);

    expect(screen.getByText('VALOR ESTIMADO')).toBeInTheDocument();
    expect(screen.getByText('R$ 12.785,00')).toBeInTheDocument();
    const highlights = within(screen.getByRole('region', { name: 'DESTAQUES DA COLEÇÃO NO CARD' }));
    expect(highlights.getByText('3 cartas em destaque')).toBeInTheDocument();
    expect(highlights.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Lionel MessiNº 10R$ 4.250',
      'Vinicius JrNº 07R$ 1.890,50',
      'EscudoR$ 380',
    ]);
  });

  it('R15: mostra quando o álbum mudou pela última vez', () => {
    render(<ShareProgressCard card={COPA_CARD} />);

    expect(screen.getByText('Atualizado hoje às 14:32')).toBeInTheDocument();
  });

  it('L13: sem destaque e sem nome de usuário, os blocos não aparecem', () => {
    render(<ShareProgressCard card={{ ...COPA_CARD, highlights: [], username: null }} />);

    expect(screen.queryByText('DESTAQUES DA COLEÇÃO NO CARD')).not.toBeInTheDocument();
    expect(screen.queryByText(/Colecionador/)).not.toBeInTheDocument();
  });

  it('L13: sem total de cartas, "Progresso indisponível" sem barra e "—" nas faltantes', () => {
    const counts = { all: 0, owned: 2, missing: 0, duplicateCards: 0, extraCopies: 0 };
    render(<ShareProgressCard card={{ ...COPA_CARD, totalCards: 0, counts }} />);

    expect(screen.getByText('Progresso indisponível')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getByText('2 no álbum')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByText(/Faltam/)).not.toBeInTheDocument();
  });
});
