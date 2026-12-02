import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCollectionCardsFilters } from './useCollectionCardsFilters';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useCollectionCardsFilters', () => {
  it('a busca só com espaços não filtra, e a aba "Todas" não manda status', () => {
    const { result } = renderHook(() => useCollectionCardsFilters());

    act(() => result.current.changeSearch('   '));
    act(() => result.current.selectTab('all'));
    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(result.current.params).toEqual({ pageSize: 8, page: 1 });
  });

  it('R8: a busca só vai para a API depois que o cliente para de digitar', () => {
    const { result } = renderHook(() => useCollectionCardsFilters());

    act(() => result.current.changeSearch('mes'));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    act(() => result.current.changeSearch('messi'));
    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(result.current.params.q).toBeUndefined();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.params.q).toBe('messi');
  });
});
