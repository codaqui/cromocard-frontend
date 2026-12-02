import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { cardElementsApi } from './card-elements.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

describe('cardElementsApi', () => {
  it('R2: busca as raridades e os idiomas das listas públicas', () => {
    void cardElementsApi.rarities();
    void cardElementsApi.languages();

    expect(vi.mocked(api).get.mock.calls).toEqual([['/rarities'], ['/languages']]);
  });
});
