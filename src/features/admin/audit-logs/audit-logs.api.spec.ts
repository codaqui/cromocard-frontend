import { beforeEach, describe, expect, it, vi } from 'vitest';

import { auditLogsApi } from './audit-logs.api';

const http = vi.hoisted(() => ({
  getPage: vi.fn().mockResolvedValue(undefined),
  get: vi.fn().mockResolvedValue(undefined),
  getFile: vi.fn(),
}));

vi.mock('@/lib/http', () => ({ api: http }));

describe('auditLogsApi', () => {
  beforeEach(() => {
    http.getPage.mockClear();
    http.get.mockClear();
  });

  it('lista os registros com os filtros como parâmetros', async () => {
    const params = { page: 2, pageSize: 10, action: 'GROUP_DELETED' as const };

    await auditLogsApi.list(params);

    expect(http.getPage).toHaveBeenCalledWith('/admin/audit-logs', params);
  });

  it('busca o detalhe de um registro pelo id', async () => {
    await auditLogsApi.getById('log-2');

    expect(http.get).toHaveBeenCalledWith('/admin/audit-logs/log-2');
  });

  it('busca o resumo de 30 dias', async () => {
    await auditLogsApi.summary();

    expect(http.get).toHaveBeenCalledWith('/admin/audit-logs/summary');
  });

  it('exporta com os filtros e lê o total do X-Total-Count', async () => {
    const blob = new Blob(['csv']);
    http.getFile.mockResolvedValue({ blob, headers: { 'x-total-count': '7' } });

    const file = await auditLogsApi.export({ preset: 'BANS' });

    expect(http.getFile).toHaveBeenCalledWith('/admin/audit-logs/export', { preset: 'BANS' });
    expect(file).toEqual({ blob, total: 7 });
  });

  it('sem o X-Total-Count, o total é zero', async () => {
    http.getFile.mockResolvedValue({ blob: new Blob([]), headers: {} });

    await expect(auditLogsApi.export({})).resolves.toMatchObject({ total: 0 });
  });
});
