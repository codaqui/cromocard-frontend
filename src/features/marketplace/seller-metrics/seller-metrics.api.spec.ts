import { describe, expect, it, vi } from 'vitest';

import { sellerMetricsApi } from './seller-metrics.api';
import { topCardsEmptyMessage, unitsSoldLabel } from './seller-metrics.labels';

const api = vi.hoisted(() => ({ getWithMeta: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('sellerMetricsApi', () => {
  it('R5, R8: pede o ranking com o período e a ordenação', async () => {
    await sellerMetricsApi.topCards({ period: 'month', sort: 'units' });

    expect(api.getWithMeta).toHaveBeenCalledWith('/me/top-cards', {
      period: 'month',
      sort: 'units',
    });
  });
});

describe('textos do ranking', () => {
  it('R6: o vazio depende de o vendedor já ter vendido', () => {
    expect(topCardsEmptyMessage({ hasSalesEver: false })).toBe('Nenhuma carta vendida ainda.');
    expect(topCardsEmptyMessage({ hasSalesEver: true })).toBe(
      'Não há dados suficientes para formar o ranking no período escolhido',
    );
  });

  it('R4: mostra as unidades vendidas no singular e no plural', () => {
    expect(unitsSoldLabel(1)).toBe('1 vendida');
    expect(unitsSoldLabel(8)).toBe('8 vendidas');
  });
});
