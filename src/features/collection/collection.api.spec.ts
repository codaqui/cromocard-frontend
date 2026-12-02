import { beforeEach, describe, expect, it, vi } from 'vitest';

import { collectionApi } from './collection.api';

const http = vi.hoisted(() => ({
  get: vi.fn().mockResolvedValue(undefined),
  patch: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/http', () => ({ api: http }));

describe('collectionApi', () => {
  beforeEach(() => {
    http.get.mockClear();
    http.patch.mockClear();
  });

  it('CCD051: consulta a privacidade da coleção', async () => {
    await collectionApi.getPrivacy();

    expect(http.get).toHaveBeenCalledWith('/collections/me/privacy');
  });

  it('CCD051: grava a privacidade da coleção', async () => {
    await collectionApi.updatePrivacy({ isPublic: false });

    expect(http.patch).toHaveBeenCalledWith('/collections/me/privacy', { isPublic: false });
  });
});
