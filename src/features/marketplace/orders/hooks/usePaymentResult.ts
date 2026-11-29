import { useEffect, useRef, useState } from 'react';

import { useCancelCheckout, useOrderResult } from '../checkout.queries';
import type { OrderResult } from '../checkout.types';

export const CONFIRMATION_TIMEOUT_MS = 30_000;
export const CANCELED_RETURN = 'cancelado';

export type PaymentView = 'loading' | 'waiting' | 'slow' | 'confirmed' | 'failed' | 'error';

function useCancelOnReturn(orderId: string, canceled: boolean) {
  const cancel = useCancelCheckout(orderId);
  const sent = useRef(false);
  useEffect(() => {
    if (!canceled || sent.current) return;
    sent.current = true;
    cancel.mutate();
  }, [canceled, cancel]);
  return cancel;
}

function useSlowConfirmation(waiting: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => setSlow(true), CONFIRMATION_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [waiting]);
  return slow;
}

function viewOf(order: OrderResult | undefined, slow: boolean): PaymentView {
  if (!order) return 'loading';
  if (order.status === 'CANCELED') return 'failed';
  if (order.status !== 'AWAITING_PAYMENT') return 'confirmed';
  return slow ? 'slow' : 'waiting';
}

export function usePaymentResult(orderId: string, outcome: string | null) {
  const canceled = outcome === CANCELED_RETURN;
  const cancel = useCancelOnReturn(orderId, canceled);
  const query = useOrderResult(orderId, !canceled);
  const order = cancel.data ?? query.data;
  const slow = useSlowConfirmation(order?.status === 'AWAITING_PAYMENT' && !canceled);
  const failedToLoad = query.isError || cancel.isError;
  const pendingCancel = canceled && !cancel.data && !failedToLoad;
  const view: PaymentView = failedToLoad
    ? 'error'
    : viewOf(pendingCancel ? undefined : order, slow);
  return { order, view };
}
