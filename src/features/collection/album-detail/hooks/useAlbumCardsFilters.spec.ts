import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAlbumCardsFilters } from './useAlbumCardsFilters';

const SEARCH_DELAY_IN_MS = 400;

describe('useAlbumCardsFilters', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('CCD037 R2: aplica os elementos depois da pausa, sem espaços e sem os vazios', () => {
    const { result } = renderHook(() => useAlbumCardsFilters());

    act(() => {
      result.current.changeElement('q', '  messi ');
      result.current.changeElement('number', '   ');
    });
    expect(result.current.hasElements).toBe(false);
    act(() => {
      vi.advanceTimersByTime(SEARCH_DELAY_IN_MS);
    });

    expect(result.current.filter).toMatchObject({ tab: 'ALL', q: 'messi', number: undefined });
    expect(result.current.hasElements).toBe(true);
  });

  it('CCD037 R5: limpar zera os elementos e a seleção e mantém a aba', () => {
    const { result } = renderHook(() => useAlbumCardsFilters());
    act(() => {
      result.current.setTab('OWNED');
      result.current.setCategoryId('brasil');
      result.current.changeElement('rarityId', 'rara');
    });
    act(() => {
      vi.advanceTimersByTime(SEARCH_DELAY_IN_MS);
    });

    act(() => {
      result.current.clear();
    });
    act(() => {
      vi.advanceTimersByTime(SEARCH_DELAY_IN_MS);
    });

    expect(result.current.filter).toEqual({ tab: 'OWNED', categoryId: undefined });
    expect(result.current.elements).toEqual({});
    expect(result.current.hasElements).toBe(false);
  });
});
