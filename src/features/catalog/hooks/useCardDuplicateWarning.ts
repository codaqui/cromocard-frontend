import { useEffect } from 'react';
import { type Control, useWatch } from 'react-hook-form';

import { useDebounce } from '@/hooks/useDebounce';

import { useCardDuplicates } from '../catalog.queries';
import type { CardFormValues, CardInput } from '../catalog.schemas';
import type { CardDuplicate } from '../catalog.types';
import type { ReportWarning } from '../components/CatalogFormModal/CatalogFormModal';

const NAME_DELAY_IN_MS = 400;

interface DuplicateWarningOptions {
  control: Control<CardFormValues, unknown, CardInput>;
  excludeId?: string;
  onWarningChange?: ReportWarning;
}

/** Mesmo nome no mesmo álbum, ou sem álbum: só avisa, sem bloquear (CCD106, R10). */
export function useCardDuplicateWarning({
  control,
  excludeId,
  onWarningChange,
}: DuplicateWarningOptions): CardDuplicate | undefined {
  const [name, albumId] = useWatch({ control, name: ['name', 'albumId'] });
  const debouncedName = useDebounce(name.trim(), NAME_DELAY_IN_MS);
  const params = { name: debouncedName, albumId: albumId || undefined, excludeId };
  const duplicate = useCardDuplicates(params).data?.[0];
  const hasWarning = duplicate !== undefined;

  useEffect(() => {
    onWarningChange?.(hasWarning);
  }, [hasWarning, onWarningChange]);

  return duplicate;
}
