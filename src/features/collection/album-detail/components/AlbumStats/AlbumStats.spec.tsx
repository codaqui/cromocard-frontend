import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { albumProgressOf } from '../../album-detail.progress';
import { AlbumStats } from './AlbumStats';

interface StatsCase {
  totalCards: number;
  owned: number;
  extraCopies?: number;
  estimatedValue?: string;
}

function renderStats({
  totalCards,
  owned,
  extraCopies = 6,
  estimatedValue = '12785.00',
}: StatsCase) {
  render(
    <AlbumStats
      progress={albumProgressOf(totalCards, { owned })}
      counts={{ extraCopies }}
      estimatedValue={estimatedValue}
    />,
  );
  const items = within(screen.getByRole('list', { name: 'Resumo do álbum' })).getAllByRole(
    'listitem',
  );
  return items.map((item) => item.textContent?.replace(/\s+/g, ' '));
}

describe('AlbumStats', () => {
  it('CA1: NO ÁLBUM com o percentual, FALTANTES, REPETIDAS a mais e VALOR ESTIMADO (R10)', () => {
    expect(renderStats({ totalCards: 54, owned: 44 })).toEqual([
      'NO ÁLBUM44cartas (81%)',
      'FALTANTES10para fechar',
      'REPETIDAS6a mais',
      'VALOR ESTIMADOR$ 12.785',
    ]);
  });

  it('R10: o valor com centavos aparece com os centavos, e uma carta fica no singular', () => {
    expect(
      renderStats({ totalCards: 54, owned: 1, extraCopies: 0, estimatedValue: '380.50' }),
    ).toEqual([
      'NO ÁLBUM1carta (1%)',
      'FALTANTES53para fechar',
      'REPETIDAS0a mais',
      'VALOR ESTIMADOR$ 380,50',
    ]);
  });

  it('CA4: sem total de cartas, NO ÁLBUM sem percentual e FALTANTES com traço (L12)', () => {
    const [owned, missing] = renderStats({ totalCards: 0, owned: 3 });

    expect(owned).toBe('NO ÁLBUM3cartas');
    expect(missing).toBe('FALTANTES—');
  });
});
