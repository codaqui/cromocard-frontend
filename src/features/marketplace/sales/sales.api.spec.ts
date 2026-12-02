import { beforeEach, describe, expect, it, vi } from 'vitest';

import { salesApi } from './sales.api';

const api = vi.hoisted(() => ({ get: vi.fn(), getWithMeta: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('salesApi (CCD109)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA1, CA15: pede a aba, o período e a página, de 20 em 20', async () => {
    const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };
    api.getWithMeta.mockResolvedValue({ data: [{ id: 's1' }], meta });

    const page = await salesApi.list({ tab: 'DELIVERED', period: 90, page: 1 });

    expect(api.getWithMeta).toHaveBeenCalledWith('/sales', {
      tab: 'DELIVERED',
      period: 90,
      page: 1,
      pageSize: 20,
    });
    expect(page).toEqual({ items: [{ id: 's1' }], meta });
  });

  it('lê o detalhe e as agências da venda', async () => {
    await salesApi.detail('s1');
    await salesApi.agencies('s1');

    expect(api.get).toHaveBeenNthCalledWith(1, '/sales/s1');
    expect(api.get).toHaveBeenNthCalledWith(2, '/sales/s1/agencies');
  });

  it('CA3, CA19: compra a etiqueta com a agência só quando há uma', async () => {
    await salesApi.purchaseLabel('s1');
    await salesApi.purchaseLabel('s1', '101');

    expect(api.post).toHaveBeenNthCalledWith(1, '/sales/s1/shipping-label', {});
    expect(api.post).toHaveBeenNthCalledWith(2, '/sales/s1/shipping-label', { agencyId: '101' });
  });

  it('CA4: devolve o link de impressão', async () => {
    api.get.mockResolvedValue({ url: 'https://etiqueta/1' });

    await expect(salesApi.printUrl('s1')).resolves.toBe('https://etiqueta/1');
    expect(api.get).toHaveBeenCalledWith('/sales/s1/shipping-label');
  });
});
