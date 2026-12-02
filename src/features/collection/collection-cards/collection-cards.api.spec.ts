import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { collectionCardsApi } from './collection-cards.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));

describe('collectionCardsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CCD036 R5: adiciona a carta à coleção do cliente com a quantidade', () => {
    void collectionCardsApi.add({ cardId: 'carta-9', quantity: 2 });

    expect(vi.mocked(api).post.mock.calls).toEqual([
      ['/collections/me/cards', { cardId: 'carta-9', quantity: 2 }],
    ]);
  });

  it('CCD036 R8: atualiza a quantidade pelo PATCH da CCD017', () => {
    void collectionCardsApi.updateQuantity({ cardId: 'carta-9', quantity: 3 });

    expect(vi.mocked(api).patch.mock.calls).toEqual([
      ['/collections/me/cards/carta-9', { quantity: 3 }],
    ]);
  });

  it('R12: lê o estado da carta na coleção do cliente', () => {
    void collectionCardsApi.holding('carta-9');

    expect(vi.mocked(api).get.mock.calls).toEqual([['/collections/me/cards/carta-9']]);
  });
});
