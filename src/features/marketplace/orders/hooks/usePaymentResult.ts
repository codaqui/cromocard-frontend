import { useEffect, useRef, useState } from 'react';

import { useCancelCheckout, useOrderResult } from '../checkout.queries';
import type { OrderResult } from '../checkout.types';

export const CONFIRMATION_TIMEOUT_MS = 30_000;
export const PAYMENT_RETURN_PARAM = 'retorno';
export const CANCELED_RETURN = 'cancelado';

export type PaymentView = 'loading' | 'waiting' | 'slow' | 'confirmed' | 'failed' | 'error';

function useCancelOnReturn(orderId: string, canceled: boolean) {
  const cancel = useCancelCheckout(orderId);
  const { mutate } = cancel;
  const sent = useRef(false);
  useEffect(() => {
    if (!canceled || sent.current) return;
    sent.current = true;
    mutate();
  }, [canceled, mutate]);
  return cancel;
}

/** Fica `true` 30 s depois de a espera começar: a tela avisa que pode demorar e a consulta para. */
function useConfirmationDeadline(waiting: boolean): boolean {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => setExpired(true), CONFIRMATION_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [waiting]);
  return expired;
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
  // Se a Stripe não expirou a sessão, o pedido segue aguardando: a tela acompanha até o webhook decidir.
  const watching = !canceled || cancel.data?.status === 'AWAITING_PAYMENT';
  const expired = useConfirmationDeadline(watching);
  const query = useOrderResult(orderId, watching && !expired);
  const order = watching ? (query.data ?? cancel.data) : (cancel.data ?? query.data);
  const failedToLoad = query.isError || cancel.isError;
  const pendingCancel = canceled && !cancel.data && !failedToLoad;
  const view: PaymentView = failedToLoad
    ? 'error'
    : viewOf(pendingCancel ? undefined : order, expired);
  return { order, view };
}
