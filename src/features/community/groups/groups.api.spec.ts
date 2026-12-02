import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { groupsApi } from './groups.api';
import { memberCountLabel } from './groups.labels';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn(), getPage: vi.fn() } }));

const http = vi.mocked(api);

describe('groupsApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('CA1: lista com busca, aba, ordem e página, sem mandar busca vazia', async () => {
    http.getPage.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    });

    await groupsApi.list({ search: 'pokémon', tab: 'MINE', sort: 'NAME', page: 2 });
    await groupsApi.list({ search: '', tab: 'ALL', sort: 'MOST_ACTIVE', page: 1 });

    expect(http.getPage.mock.calls).toEqual([
      ['/groups', { search: 'pokémon', tab: 'MINE', sort: 'NAME', page: 2, pageSize: 20 }],
      ['/groups', { search: undefined, tab: 'ALL', sort: 'MOST_ACTIVE', page: 1, pageSize: 20 }],
    ]);
  });

  it('busca o grupo e entra pelas rotas de /groups/:id', async () => {
    http.get.mockResolvedValue({ id: 'g1' });
    http.post.mockResolvedValue({ groupId: 'g1', result: 'MEMBER' });

    await groupsApi.detail('g1');
    expect(await groupsApi.join('g1')).toEqual({ groupId: 'g1', result: 'MEMBER' });

    expect(http.get.mock.calls).toEqual([['/groups/g1']]);
    expect(http.post.mock.calls).toEqual([['/groups/g1/join']]);
  });

  it('escreve a quantidade de membros no singular e no plural', () => {
    expect(memberCountLabel(1)).toBe('1 membro');
    expect(memberCountLabel(1840)).toBe('1.840 membros');
  });
});
