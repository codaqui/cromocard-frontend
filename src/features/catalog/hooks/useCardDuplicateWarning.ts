import type { UseQueryResult } from '@tanstack/react-query';
import { useEffect } from 'react';
import { type Control, useWatch } from 'react-hook-form';

import { useDebounce } from '@/hooks/useDebounce';

import { useCardDuplicates } from '../catalog.queries';
import type { CardFormValues, CardInput } from '../catalog.schemas';
import type { CardDuplicate, DuplicateCheck } from '../catalog.types';
import type { ReportDuplicateCheck } from '../components/CatalogFormModal/CatalogFormModal';

const NAME_DELAY_IN_MS = 400;

interface DuplicateWarningOptions {
  control: Control<CardFormValues, unknown, CardInput>;
  editingCardId?: string;
  onCheckChange?: ReportDuplicateCheck;
}

interface DuplicateState {
  check: DuplicateCheck;
  duplicate?: CardDuplicate;
}

function duplicateStateOf(query: UseQueryResult<CardDuplicate[]>): DuplicateState {
  const duplicate = query.isEnabled ? query.data?.[0] : undefined;
  if (duplicate) return { check: 'found', duplicate };
  const isVerified = query.isEnabled && query.isSuccess && !query.isPlaceholderData;
  return { check: isVerified ? 'none' : 'unchecked' };
}

export function useCardDuplicateWarning({
  control,
  editingCardId,
  onCheckChange,
}: DuplicateWarningOptions): CardDuplicate | undefined {
  const [name, albumId] = useWatch({ control, name: ['name', 'albumId'] });
  const debouncedName = useDebounce(name.trim(), NAME_DELAY_IN_MS);
  const params = { name: debouncedName, albumId: albumId || undefined, excludeId: editingCardId };
  const { check, duplicate } = duplicateStateOf(useCardDuplicates(params));

  useEffect(() => {
    onCheckChange?.(check);
  }, [check, onCheckChange]);

  return duplicate;
}
