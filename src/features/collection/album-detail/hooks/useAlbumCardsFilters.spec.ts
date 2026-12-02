import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAlbumCardsFilters } from './useAlbumCardsFilters';

const SEARCH_DELAY_IN_MS = 400;

function renderFilters() {
  const { result } = renderHook(() => useAlbumCardsFilters());
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  return { result, wait };
}

describe('useAlbumCardsFilters', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('CCD037 R2: aplica a busca e o Nº depois da pausa, sem espaços e sem os vazios', () => {
    const { result, wait } = renderFilters();

    act(() => {
      result.current.changeElement('q', '  messi ');
      result.current.changeElement('number', '   ');
    });
    wait(SEARCH_DELAY_IN_MS - 1);
    expect(result.current.hasElements).toBe(false);
    wait(1);

    expect(result.current.filter).toMatchObject({ tab: 'ALL', q: 'messi', number: undefined });
    expect(result.current.hasElements).toBe(true);
  });

  it('CCD037 R2: a raridade e o idioma entram na consulta na hora, sem esperar a pausa', () => {
    const { result } = renderFilters();

    act(() => {
      result.current.changeElement('rarityId', 'rara');
      result.current.changeElement('languageId', 'pt');
    });

    expect(result.current.filter).toEqual({ tab: 'ALL', rarityId: 'rara', languageId: 'pt' });
    expect(result.current.hasElements).toBe(true);
  });

  it('CCD037 R5: limpar zera na hora os elementos e a seleção e mantém a aba', () => {
    const { result, wait } = renderFilters();
    act(() => {
      result.current.setTab('OWNED');
      result.current.setCategoryId('brasil');
      result.current.changeElement('q', 'messi');
      result.current.changeElement('rarityId', 'rara');
    });
    wait(SEARCH_DELAY_IN_MS);

    act(() => {
      result.current.clear();
    });

    expect(result.current.filter).toEqual({ tab: 'OWNED' });
    expect(result.current.elements).toEqual({});
    expect(result.current.hasElements).toBe(false);
    wait(SEARCH_DELAY_IN_MS);
    expect(result.current.filter).toEqual({ tab: 'OWNED' });
  });

  it('CCD037 R5: limpar antes da pausa descarta a busca que ainda não tinha entrado', () => {
    const { result, wait } = renderFilters();
    act(() => {
      result.current.changeElement('q', 'mess');
    });

    act(() => {
      result.current.clear();
    });
    wait(SEARCH_DELAY_IN_MS);

    expect(result.current.filter).toEqual({ tab: 'ALL' });
  });

  it('CCD037 R5: digitar logo depois de limpar não traz de volta a busca anterior', () => {
    const { result, wait } = renderFilters();
    act(() => {
      result.current.changeElement('q', 'messi');
    });
    wait(SEARCH_DELAY_IN_MS);
    act(() => {
      result.current.clear();
      result.current.changeElement('q', 'ney');
    });

    wait(SEARCH_DELAY_IN_MS - 1);
    expect(result.current.filter.q).toBeUndefined();
    wait(1);
    expect(result.current.filter.q).toBe('ney');
  });

  it('CCD037 R5: limpar leva o foco para a busca', () => {
    const { result } = renderFilters();
    const search = document.createElement('input');
    document.body.append(search);
    result.current.searchRef.current = search;

    act(() => {
      result.current.clear();
    });

    expect(search).toHaveFocus();
    search.remove();
  });
});
