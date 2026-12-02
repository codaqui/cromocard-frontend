import { beforeEach, describe, expect, it, vi } from 'vitest';

import { adminOrdersApi } from './admin-orders.api';

const api = vi.hoisted(() => ({ get: vi.fn(), getPage: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('adminOrdersApi (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('R3: lê os 4 totais num endpoint próprio, sem os filtros da lista', async () => {
    const summary = { pendingTransfers: { orders: 1 } };
    api.get.mockResolvedValue(summary);

    await expect(adminOrdersApi.summary()).resolves.toBe(summary);
    expect(api.get).toHaveBeenCalledWith('/admin/orders/summary');
  });

  it('CA1, CA2, CA20: pede a aba, o período, a busca e a página, de 8 em 8', async () => {
    const page = { data: [{ id: 'o1' }], meta: { page: 2, total: 9 } };
    api.getPage.mockResolvedValue(page);

    const result = await adminOrdersApi.list({ tab: 'DELIVERED', period: '90', q: 'ana', page: 2 });

    expect(api.getPage).toHaveBeenCalledWith('/admin/orders', {
      tab: 'DELIVERED',
      period: '90',
      q: 'ana',
      page: 2,
      pageSize: 8,
    });
    expect(result).toBe(page);
  });

  it('CA1: sem busca, não manda o q', async () => {
    await adminOrdersApi.list({ tab: 'ALL', period: '30', q: '', page: 1 });

    expect(api.getPage).toHaveBeenCalledWith('/admin/orders', {
      tab: 'ALL',
      period: '30',
      q: undefined,
      page: 1,
      pageSize: 8,
    });
  });

  it('CA3: lê o detalhe do pedido', async () => {
    await adminOrdersApi.detail('o1');

    expect(api.get).toHaveBeenCalledWith('/admin/orders/o1');
  });

  it('CA4, CA6: cancela com o motivo e libera sem corpo, devolvendo o detalhe atualizado', async () => {
    api.post.mockResolvedValueOnce({ status: 'CANCELED' }).mockResolvedValueOnce({
      status: 'COMPLETED',
    });

    await expect(adminOrdersApi.cancel('o1', 'Carta errada')).resolves.toEqual({
      status: 'CANCELED',
    });
    await expect(adminOrdersApi.release('o2')).resolves.toEqual({ status: 'COMPLETED' });
    expect(api.post).toHaveBeenNthCalledWith(1, '/admin/orders/o1/cancel', {
      reason: 'Carta errada',
    });
    expect(api.post).toHaveBeenNthCalledWith(2, '/admin/orders/o2/release');
  });
});
