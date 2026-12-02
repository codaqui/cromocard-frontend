import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { achievementsApi } from './achievements.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

const lastGet = () => vi.mocked(api).get.mock.calls.at(-1);

describe('achievementsApi', () => {
  it('R3: lista a vitrine do próprio perfil', () => {
    void achievementsApi.list({ kind: 'me' });
    expect(lastGet()).toEqual(['/users/me/achievements']);
  });

  it('R5: lista a vitrine pública pelo id do usuário', () => {
    void achievementsApi.list({ kind: 'profile', userId: 'u-1' });
    expect(lastGet()).toEqual(['/profiles/u-1/achievements']);
  });

  it('R6: busca o detalhe nos dois perfis', () => {
    void achievementsApi.getDetail({ kind: 'me' }, 'a-1');
    expect(lastGet()).toEqual(['/users/me/achievements/a-1']);
    void achievementsApi.getDetail({ kind: 'profile', userId: 'u-1' }, 'a-2');
    expect(lastGet()).toEqual(['/profiles/u-1/achievements/a-2']);
  });
});
