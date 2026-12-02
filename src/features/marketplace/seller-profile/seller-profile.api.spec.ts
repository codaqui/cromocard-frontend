import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sellerProfileApi } from './seller-profile.api';

const get = vi.hoisted(() => vi.fn());
const patch = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());

vi.mock('@/lib/http', () => ({ api: { get, patch, post } }));

describe('sellerProfileApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lê e grava o perfil da loja em /me/seller-profile', async () => {
    const input = { storeName: 'Loja', bio: null, avatarUrl: null };
    await sellerProfileApi.get();
    await sellerProfileApi.update(input);

    expect(get).toHaveBeenCalledWith('/me/seller-profile');
    expect(patch).toHaveBeenCalledWith('/me/seller-profile', input);
  });

  it('CA3: envia o logo na pasta avatars', async () => {
    const file = new File(['png'], 'logo.png', { type: 'image/png' });
    await sellerProfileApi.uploadLogo(file);

    const [path, form] = post.mock.calls[0] as [string, FormData];
    expect(path).toBe('/uploads');
    expect(form.get('folder')).toBe('avatars');
    expect(form.get('file')).toBe(file);
  });
});
