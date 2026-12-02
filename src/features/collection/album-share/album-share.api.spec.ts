import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { albumShareApi } from './album-share.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), patch: vi.fn() } }));

describe('albumShareApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('R3: pede o cartão do compartilhar do álbum da coleção do cliente', () => {
    void albumShareApi.get('copa');

    expect(vi.mocked(api).get.mock.calls).toEqual([['/collections/me/albums/copa/share']]);
  });

  it('R8: grava a opção de mostrar as faltantes', () => {
    void albumShareApi.setShowMissing('copa', false);

    expect(vi.mocked(api).patch.mock.calls).toEqual([
      ['/collections/me/albums/copa/share', { showMissingOnShare: false }],
    ]);
  });

  it('R9: pede a página pública pelo nome de usuário e o álbum', () => {
    void albumShareApi.shared('elisa.raras', 'copa');

    expect(vi.mocked(api).get.mock.calls).toEqual([
      ['/collections/shared/elisa.raras/albums/copa'],
    ]);
  });
});
