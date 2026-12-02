import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ordersApi } from './orders.api';

const api = vi.hoisted(() => ({ get: vi.fn(), getWithMeta: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('ordersApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA2, CA12: pede a página e a aba escolhidas, de 20 em 20, e devolve os pedidos com as contagens', async () => {
    const meta = { page: 2, pageSize: 20, total: 25, totalPages: 2, counts: {} };
    api.getWithMeta.mockResolvedValue({ data: [{ id: 'o1' }], meta });

    const page = await ordersApi.list({ status: 'SHIPPED', page: 2 });

    expect(api.getWithMeta).toHaveBeenCalledWith('/orders', {
      status: 'SHIPPED',
      page: 2,
      pageSize: 20,
    });
    expect(page).toEqual({ items: [{ id: 'o1' }], meta });
  });

  it('CA3: lê o detalhe do pedido pelo id', async () => {
    await ordersApi.detail('o1');

    expect(api.get).toHaveBeenCalledWith('/orders/o1');
  });

  it('CCD110 CA11: confirma o recebimento sem corpo e devolve o detalhe atualizado', async () => {
    api.post.mockResolvedValue({ id: 'o1', status: 'COMPLETED' });

    const order = await ordersApi.confirmReceipt('o1');

    expect(api.post).toHaveBeenCalledWith('/orders/o1/confirm-receipt');
    expect(order).toEqual({ id: 'o1', status: 'COMPLETED' });
  });

  it('CCD110 CA11, CA17: relata o problema com a descrição e devolve o detalhe atualizado', async () => {
    api.post.mockResolvedValue({ id: 'o1', problemReportedAt: '2026-11-21T13:00:00Z' });

    const order = await ordersApi.reportProblem('o1', 'A carta chegou com a borda dobrada.');

    expect(api.post).toHaveBeenCalledWith('/orders/o1/problem', {
      description: 'A carta chegou com a borda dobrada.',
    });
    expect(order).toEqual({ id: 'o1', problemReportedAt: '2026-11-21T13:00:00Z' });
  });
});
