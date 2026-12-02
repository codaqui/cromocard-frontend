import { describe, expect, it } from 'vitest';

import { salesLabel } from './home.format';

describe('home.format', () => {
  it('usa o singular para uma venda', () => {
    expect(salesLabel(1)).toBe('1 venda');
    expect(salesLabel(18)).toBe('18 vendas');
  });
});
