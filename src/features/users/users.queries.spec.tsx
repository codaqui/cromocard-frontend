import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { profileApi } from './profile.api';
import { usersApi } from './users.api';
import { useDeleteMe, useMe, usersKeys } from './users.queries';
import type { MyProfile } from './users.types';

const signOut = vi.fn();

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ signOut }) }));

vi.mock('./users.api', () => ({
  usersApi: {
    deleteMe: vi.fn(),
  },
}));

vi.mock('./profile.api', () => ({
  profileApi: {
    getMe: vi.fn(),
  },
}));

function buildMe(): MyProfile {
  return {
    id: 'user-1',
    name: 'Ana Colecionadora',
    email: 'ana@cromocard.dev',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    emailVerified: true,
    createdAt: '2026-10-01T00:00:00.000Z',
    username: null,
    phone: null,
    profile: { bio: null, avatarUrl: null },
  };
}

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('usersKeys', () => {
  it('a chave de perfil é estável', () => {
    expect(usersKeys.me()).toEqual(['users', 'me']);
  });
});

describe('useMe', () => {
  beforeEach(() => {
    vi.mocked(profileApi.getMe).mockReset();
  });

  it('busca o próprio perfil, com a bio e a foto', async () => {
    vi.mocked(profileApi.getMe).mockResolvedValue(buildMe());

    const { result } = renderHook(() => useMe(), { wrapper });

    await waitFor(() =>
      expect(result.current.data?.profile).toEqual({ bio: null, avatarUrl: null }),
    );
  });
});

describe('useDeleteMe', () => {
  beforeEach(() => {
    vi.mocked(usersApi.deleteMe).mockReset();
  });

  it('CCD052 CA1: exclui a própria conta com a confirmação e encerra a sessão', async () => {
    vi.mocked(usersApi.deleteMe).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteMe(), { wrapper });
    result.current.mutate({ password: 'Senha@Forte1' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(vi.mocked(usersApi.deleteMe).mock.calls[0]?.[0]).toEqual({ password: 'Senha@Forte1' });
    expect(signOut).toHaveBeenCalled();
  });
});
