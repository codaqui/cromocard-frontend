import { describe, expect, it } from 'vitest';

import { COPA_CARD } from './album-share.fixtures';
import { shareSnapshotOf } from './album-share.snapshot';

const NOW = new Date(2026, 11, 1, 15, 0);

describe('shareSnapshotOf', () => {
  it('R12: leva para a imagem os mesmos textos do cartão de 44 de 54', () => {
    expect(shareSnapshotOf(COPA_CARD, NOW)).toEqual({
      eyebrow: 'ÁLBUM OFICIAL • CromoCard',
      title: 'Copa do Mundo 2026',
      collector: 'Colecionador: @elisa.raras',
      value: 'VALOR ESTIMADO R$\u00a012.785,00',
      progress: '81% Concluído (44 de 54 cartas)',
      remaining: 'Faltam 10 cartas para completar',
      fill: 0.81,
      totals: '44 no álbum (81%) • 10 faltantes • 6 repetidas',
      highlights: [
        'Lionel Messi • Nº 10 • R$\u00a04.250',
        'Vinicius Jr • Nº 07 • R$\u00a01.890,50',
        'Escudo • R$\u00a0380',
      ],
      updated: 'Atualizado hoje às 14:32',
    });
  });

  it('L13: sem total, "Progresso indisponível", sem barra e sem o "Faltam"', () => {
    const card = {
      ...COPA_CARD,
      totalCards: 0,
      username: null,
      counts: { all: 0, owned: 0, missing: 0, duplicateCards: 0, extraCopies: 0 },
    };

    expect(shareSnapshotOf(card, NOW)).toMatchObject({
      collector: null,
      progress: 'Progresso indisponível',
      remaining: null,
      fill: null,
      totals: '0 no álbum • — • 0 repetidas',
    });
  });
});
