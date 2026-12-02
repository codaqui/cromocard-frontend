import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CollectionSummaryCards } from './CollectionSummaryCards';

const cards = { total: 264, owned: 184, missing: 80, extraCopies: 28 };

function valueOf(label: string) {
  return screen.getByRole('region', { name: label }).textContent;
}

describe('CollectionSummaryCards', () => {
  it('CA1: mostra o valor estimado com a variação e os quatro contadores', () => {
    render(
      <CollectionSummaryCards
        summary={{ cards, estimatedValue: { amount: '34250.00', variationPercent: 14.2 } }}
      />,
    );

    expect(valueOf('Valor estimado')?.replace(/\s/g, ' ')).toContain('R$ 34.250');
    expect(screen.getByText('+14,2% em 30 dias')).toBeInTheDocument();
    expect(['Total de cartas', 'Possuo', 'Faltantes', 'Repetidas'].map(valueOf)).toEqual([
      'Total de cartas264',
      'Possuo184',
      'Faltantes80',
      'Repetidas28',
    ]);
  });

  it('CA5: coleção vazia mostra tudo zerado, sem a variação', () => {
    render(
      <CollectionSummaryCards
        summary={{
          cards: { total: 0, owned: 0, missing: 0, extraCopies: 0 },
          estimatedValue: { amount: '0.00', variationPercent: null },
        }}
      />,
    );

    expect(screen.queryByText(/em 30 dias/)).not.toBeInTheDocument();
    expect(valueOf('Possuo')).toBe('Possuo0');
  });
});
