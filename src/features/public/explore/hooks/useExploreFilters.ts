import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { filtersFromSearchParams, searchParamsFromFilters } from '../explore.search-params';
import type { ExploreFilters } from '../explore.types';

export function useExploreFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromSearchParams(params), [params]);
  const setFilters = useCallback(
    (next: ExploreFilters) => setParams(searchParamsFromFilters(next)),
    [setParams],
  );
  return { filters, setFilters };
}
