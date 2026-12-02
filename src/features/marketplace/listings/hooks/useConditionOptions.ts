import { useCardConditions } from '../listings.queries';
import type { ConditionOptions } from '../listings.types';

export function useConditionOptions(): ConditionOptions {
  const query = useCardConditions();
  const status = query.isError ? 'error' : query.data ? 'ready' : 'loading';
  return { items: query.data ?? [], status, retry: () => void query.refetch() };
}
