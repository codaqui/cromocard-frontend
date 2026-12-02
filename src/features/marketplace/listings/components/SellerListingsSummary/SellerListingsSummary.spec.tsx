import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SellerListingsSummary } from './SellerListingsSummary';

describe('SellerListingsSummary', () => {
  it('CA8: mostra ativos com os criados na semana, pausados e esgotados', () => {
    render(
      <SellerListingsSummary counts={{ active: 2, paused: 1, soldOut: 1, activeThisWeek: 1 }} />,
    );

    const cards = within(screen.getByRole('list', { name: 'Resumo dos anúncios' })).getAllByRole(
      'listitem',
    );
    expect(cards.map((card) => card.textContent)).toEqual([
      'Anúncios ativos2+1 esta semana',
      'Pausados1Fora do marketplace',
      'Esgotados1Sem estoque',
    ]);
  });
});
