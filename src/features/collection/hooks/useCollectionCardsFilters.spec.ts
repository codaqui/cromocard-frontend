import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useCollectionCardsFilters } from './useCollectionCardsFilters';

describe('useCollectionCardsFilters', () => {
  it('a busca só com espaços não filtra, e a aba "Todas" não manda status', () => {
    const { result } = renderHook(() => useCollectionCardsFilters());

    act(() => result.current.changeSearch('   '));
    act(() => result.current.selectTab('all'));

    expect(result.current.params).toEqual({ pageSize: 8, page: 1 });
  });
});
