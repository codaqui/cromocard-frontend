import { useState } from 'react';

import { toApiError } from '@/lib/api-error';

import { labelTexts } from '../sales.labels';
import { usePurchaseLabel } from '../sales.queries';
import type { GeneratedLabel, SenderField } from '../sales.types';

const SENDER_FIELDS: readonly SenderField[] = ['cpf', 'phone', 'address'];

const isSenderField = (field: string): field is SenderField =>
  (SENDER_FIELDS as readonly string[]).includes(field);

export function purchaseErrorOf(error: unknown): string {
  const { code, details = [] } = toApiError(error);
  if (code === 'SHIPPING_LABEL_REJECTED') {
    return labelTexts.rejected(details[0]?.message ?? labelTexts.failure);
  }
  if (code === 'SENDER_DATA_REQUIRED') {
    return labelTexts.senderMissing(details.map(({ field }) => field).filter(isSenderField));
  }
  return labelTexts.failure;
}

export function useGenerateLabel(saleId: string) {
  const purchase = usePurchaseLabel(saleId);
  const [agencyId, setAgencyId] = useState('');
  const [label, setLabel] = useState<GeneratedLabel | null>(null);

  const generate = () => {
    if (purchase.isPending) return;
    purchase.mutate(agencyId || undefined, { onSuccess: setLabel });
  };

  return {
    agencyId,
    setAgencyId,
    label,
    generate,
    isGenerating: purchase.isPending,
    error: purchase.isError ? purchaseErrorOf(purchase.error) : null,
  };
}
