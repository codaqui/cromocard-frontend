import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { albumShareApi } from './album-share.api';
import { albumShareKeys } from './album-share.keys';
import { useAlbumShare, useSharedAlbum, useUpdateShowMissing } from './album-share.queries';
import type { AlbumShare } from './album-share.types';

vi.mock('./album-share.api', () => ({
  albumShareApi: { get: vi.fn(), setShowMissing: vi.fn(), shared: vi.fn() },
}));

const mocked = vi.mocked(albumShareApi);

const SHARE = { albumId: 'copa', showMissingOnShare: true } as AlbumShare;

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useAlbumShare', () => {
  it('R3: lê o cartão de novo a cada abertura, mesmo com o cache fresco', async () => {
    const { client, wrapper } = setup();
    client.setQueryData(albumShareKeys.share('copa'), SHARE);
    mocked.get.mockResolvedValue({ ...SHARE, title: 'Copa atualizada' });

    const { result } = renderHook(() => useAlbumShare('copa'), { wrapper });

    await waitFor(() => expect(result.current.data?.title).toBe('Copa atualizada'));
    expect(mocked.get).toHaveBeenCalledWith('copa');
  });
});

describe('useUpdateShowMissing', () => {
  it('CA7: desliga a opção na hora e grava a resposta da API', async () => {
    const { client, wrapper } = setup();
    client.setQueryData(albumShareKeys.share('copa'), SHARE);
    let resolve: (share: AlbumShare) => void = () => undefined;
    mocked.setShowMissing.mockReturnValue(new Promise((done) => (resolve = done)));

    const { result } = renderHook(() => useUpdateShowMissing('copa'), { wrapper });
    act(() => result.current.mutate(false));

    await waitFor(() =>
      expect(
        client.getQueryData<AlbumShare>(albumShareKeys.share('copa'))?.showMissingOnShare,
      ).toBe(false),
    );
    act(() => resolve({ ...SHARE, showMissingOnShare: false, updatedAt: 'agora' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData(albumShareKeys.share('copa'))).toMatchObject({ updatedAt: 'agora' });
    expect(mocked.setShowMissing).toHaveBeenCalledWith('copa', false);
  });

  it('R8: se a API falhar, a opção volta ao que era', async () => {
    const { client, wrapper } = setup();
    client.setQueryData(albumShareKeys.share('copa'), SHARE);
    mocked.setShowMissing.mockRejectedValue(new Error('offline'));

    const { result } = renderHook(() => useUpdateShowMissing('copa'), { wrapper });
    act(() => result.current.mutate(false));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(client.getQueryData(albumShareKeys.share('copa'))).toEqual(SHARE);
  });

  it('R8: sem cartão no cache, só grava', async () => {
    const { client, wrapper } = setup();
    mocked.setShowMissing.mockRejectedValue(new Error('offline'));

    const { result } = renderHook(() => useUpdateShowMissing('copa'), { wrapper });
    act(() => result.current.mutate(true));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(client.getQueryData(albumShareKeys.share('copa'))).toBeUndefined();
  });
});

describe('useSharedAlbum', () => {
  it('R9: busca a página do link pelo nome de usuário e o álbum', async () => {
    const { wrapper } = setup();
    mocked.shared.mockResolvedValue({ albumId: 'copa' } as never);

    const { result } = renderHook(() => useSharedAlbum('elisa.raras', 'copa'), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual({ albumId: 'copa' }));
    expect(mocked.shared).toHaveBeenCalledWith('elisa.raras', 'copa');
  });
});
