import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { profileApi } from './profile.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

function callsOf(method: keyof typeof api) {
  return vi.mocked(api)[method].mock.calls;
}

describe('profileApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lê e atualiza o próprio perfil em /users/me', () => {
    void profileApi.getMe();
    void profileApi.updateMe({ bio: 'Oi' });

    expect(callsOf('get')[0]).toEqual(['/users/me']);
    expect(callsOf('patch')[0]).toEqual(['/users/me', { bio: 'Oi' }]);
  });

  it('envia a foto no campo file e a remove em /users/me/avatar', () => {
    const file = new File(['jpg'], 'foto.jpg', { type: 'image/jpeg' });

    void profileApi.uploadAvatar(file);
    void profileApi.removeAvatar();

    const [url, form] = callsOf('post')[0] ?? [];
    expect(url).toBe('/users/me/avatar');
    expect((form as FormData).get('file')).toBe(file);
    expect(callsOf('delete')[0]).toEqual(['/users/me/avatar']);
  });

  it('usa as rotas de /me/addresses', () => {
    const address = {
      label: 'Casa',
      zipCode: '01310-100',
      street: 'Avenida Paulista',
      number: '1000',
      complement: null,
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    };

    void profileApi.listAddresses();
    void profileApi.createAddress(address);
    void profileApi.updateAddress('casa', { number: '1200' });
    void profileApi.makePrimaryAddress('casa');
    void profileApi.removeAddress('studio');

    expect(callsOf('get')[0]).toEqual(['/me/addresses']);
    expect(callsOf('post')).toEqual([
      ['/me/addresses', address],
      ['/me/addresses/casa/make-primary'],
    ]);
    expect(callsOf('patch')[0]).toEqual(['/me/addresses/casa', { number: '1200' }]);
    expect(callsOf('delete')[0]).toEqual(['/me/addresses/studio']);
  });

  it('busca o CEP só com os dígitos', () => {
    void profileApi.lookupZipCode('01310-100');

    expect(callsOf('get')[0]).toEqual(['/zip-codes/01310100']);
  });
});
