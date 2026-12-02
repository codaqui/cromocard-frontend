import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COPIED_FEEDBACK_MS, useCopyFeedback } from './useCopyFeedback';

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useCopyFeedback', () => {
  it('CA2: copia o link e mostra "Link copiado" por 2 segundos', async () => {
    writeText.mockResolvedValue();
    const { result } = renderHook(() => useCopyFeedback());

    await act(() => result.current.copy('https://cromocard.com.br/u/elisa/albuns/copa'));

    expect(writeText).toHaveBeenCalledWith('https://cromocard.com.br/u/elisa/albuns/copa');
    expect(result.current.copied).toBe(true);
    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1);
    });
    expect(result.current.copied).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.copied).toBe(false);
  });

  it('R6: se o navegador recusar a cópia, avisa a falha', async () => {
    writeText.mockRejectedValue(new Error('negado'));
    const { result } = renderHook(() => useCopyFeedback());

    await act(() => result.current.copy('link'));

    expect(result.current).toMatchObject({ copied: false, failed: true });
  });

  it('R6: sem área de transferência no navegador, avisa a falha', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    const { result } = renderHook(() => useCopyFeedback());

    await act(() => result.current.copy('link'));

    expect(result.current.failed).toBe(true);
  });
});
