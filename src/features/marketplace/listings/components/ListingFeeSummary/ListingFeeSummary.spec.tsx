import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListingFeeSummary } from './ListingFeeSummary';

const normalize = (text: string | null) => text?.replace(/\s/g, ' ');

describe('ListingFeeSummary', () => {
  it('L2: mostra a taxa e o líquido do preço digitado', () => {
    render(<ListingFeeSummary price="1.850,00" />);

    expect(normalize(screen.getByText(/92,50/).textContent)).toBe('- R$ 92,50');
    expect(normalize(screen.getByText(/1.757,50/).textContent)).toBe('R$ 1.757,50');
  });

  it('mostra zero enquanto o preço não é válido', () => {
    render(<ListingFeeSummary price="abc" />);

    expect(normalize(screen.getByText(/^- R\$/).textContent)).toBe('- R$ 0,00');
  });
});
