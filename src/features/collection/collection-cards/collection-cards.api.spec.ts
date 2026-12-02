import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { collectionCardsApi } from './collection-cards.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

describe('collectionCardsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('R3: adiciona a carta à coleção do cliente pelo id', () => {
    void collectionCardsApi.add('carta-9');

    expect(vi.mocked(api).post.mock.calls).toEqual([
      ['/collections/me/cards', { cardId: 'carta-9' }],
    ]);
  });

  it('R12: lê o estado da carta na coleção do cliente', () => {
    void collectionCardsApi.holding('carta-9');

    expect(vi.mocked(api).get.mock.calls).toEqual([['/collections/me/cards/carta-9']]);
  });
});
