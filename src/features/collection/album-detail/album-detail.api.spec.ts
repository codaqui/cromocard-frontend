import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { albumDetailApi } from './album-detail.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getPage: vi.fn(), patch: vi.fn(), post: vi.fn() },
}));

describe('albumDetailApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('R11: pede o cabeçalho do álbum da coleção do cliente', () => {
    void albumDetailApi.get('copa');

    expect(vi.mocked(api).get.mock.calls).toEqual([['/collections/me/albums/copa']]);
  });

  it('R10: pede as cartas de 24 em 24, com a aba como status e sem status em Todas', () => {
    void albumDetailApi.cards('copa', { tab: 'MISSING' }, 2);
    void albumDetailApi.cards('copa', { tab: 'ALL' }, 1);

    expect(vi.mocked(api).getPage.mock.calls).toEqual([
      ['/collections/me/albums/copa/cards', { status: 'MISSING', page: 2, pageSize: 24 }],
      ['/collections/me/albums/copa/cards', { status: undefined, page: 1, pageSize: 24 }],
    ]);
  });

  it('CCD034 R4: manda a seleção escolhida junto com a aba', () => {
    void albumDetailApi.cards('copa', { tab: 'OWNED', categoryId: 'brasil' }, 1);

    expect(vi.mocked(api).getPage.mock.calls.at(-1)).toEqual([
      '/collections/me/albums/copa/cards',
      { status: 'OWNED', categoryId: 'brasil', page: 1, pageSize: 24 },
    ]);
  });

  it('CCD014 R3: marca a carta com o status escolhido na coleção do cliente', () => {
    void albumDetailApi.mark('carta-9', 'OWNED');

    expect(vi.mocked(api).patch.mock.calls).toEqual([
      ['/collections/me/cards/carta-9', { status: 'OWNED' }],
    ]);
  });

  it('CCD035 R4: reseta o progresso do álbum na coleção do cliente', () => {
    void albumDetailApi.reset('copa');

    expect(vi.mocked(api).post.mock.calls).toEqual([['/collections/me/albums/copa/reset']]);
  });

  it('CCD017 R3: grava a quantidade da carta no mesmo recurso', () => {
    void albumDetailApi.setQuantity('carta-9', 3);

    expect(vi.mocked(api).patch.mock.calls).toEqual([
      ['/collections/me/cards/carta-9', { quantity: 3 }],
    ]);
  });

  it('CCD018 R3: o "−" e a lixeira são ações da carta na coleção', () => {
    void albumDetailApi.decrement('carta-9');
    void albumDetailApi.remove('carta-9');

    expect(vi.mocked(api).post.mock.calls).toEqual([
      ['/collections/me/cards/carta-9/decrement'],
      ['/collections/me/cards/carta-9/remove'],
    ]);
  });
});
