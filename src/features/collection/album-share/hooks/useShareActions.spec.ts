import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COPA_CARD } from '../album-share.fixtures';
import { useShareActions } from './useShareActions';

const downloadShareImage = vi.hoisted(() => vi.fn<() => Promise<void>>());

vi.mock('../album-share.image', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  downloadShareImage,
}));

const LINK = 'https://cromocard.com.br/u/elisa.raras/albuns/copa';
const writeText = vi.fn<(text: string) => Promise<void>>();
const share = vi.fn<(data: ShareData) => Promise<void>>();
const open = vi.fn();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue();
  share.mockReset().mockResolvedValue();
  downloadShareImage.mockReset().mockResolvedValue();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  Object.defineProperty(navigator, 'share', { value: share, configurable: true });
  vi.spyOn(window, 'open').mockImplementation(open);
});

afterEach(() => {
  vi.restoreAllMocks();
  open.mockReset();
});

describe('useShareActions', () => {
  it('R16: sem link (coleção privada ou sem nome de usuário), nenhuma ação compartilha', () => {
    const { result } = renderHook(() => useShareActions(COPA_CARD, null));

    act(() => {
      result.current.copyLink();
      result.current.native.share();
      result.current.openNetwork('whatsapp');
    });

    expect([writeText, share, open].map((spy) => spy.mock.calls.length)).toEqual([0, 0, 0]);
  });

  it('CA3: a rede abre numa nova aba, sem acesso à página de origem', () => {
    const { result } = renderHook(() => useShareActions(COPA_CARD, LINK));

    act(() => {
      result.current.openNetwork('facebook');
    });

    expect(open).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent(LINK)),
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('CA3: o compartilhamento nativo recebe o título e o link, e cancelar não quebra a tela', async () => {
    share.mockRejectedValue(new DOMException('cancelado', 'AbortError'));
    const { result } = renderHook(() => useShareActions(COPA_CARD, LINK));

    await act(async () => {
      result.current.native.share();
      await Promise.resolve();
    });

    expect(share).toHaveBeenCalledWith({ title: COPA_CARD.title, url: LINK });
    expect(result.current.native.failed).toBe(false);
  });

  it('CA2: "Copiar Link" e, sem compartilhamento nativo, "Compartilhar Link Público" copiam o link', async () => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    const { result } = renderHook(() => useShareActions(COPA_CARD, LINK));

    await act(async () => {
      result.current.copyLink();
      result.current.native.share();
      await Promise.resolve();
    });

    expect(writeText.mock.calls).toEqual([[LINK], [LINK]]);
    expect([result.current.link.copied, result.current.native.copied]).toEqual([true, true]);
  });

  it('R12: se o PNG falhar, avisa a falha e tenta de novo do zero', async () => {
    downloadShareImage.mockRejectedValueOnce(new Error('sem canvas'));
    const { result } = renderHook(() => useShareActions(COPA_CARD, LINK));

    await act(async () => {
      result.current.image.download(document.body);
      await Promise.resolve();
    });
    expect(result.current.image.failed).toBe(true);

    await act(async () => {
      result.current.image.download(document.body);
      await Promise.resolve();
    });
    expect(result.current.image.failed).toBe(false);
  });
});
