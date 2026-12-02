import { formatOrderDate, formatOrderDateTime } from '@/features/marketplace';

import { orderDetailTexts as texts } from './admin-orders.labels';
import type { AdminOrderDetail, OrderStatus } from './admin-orders.types';

export type TimelineStepState = 'done' | 'current' | 'pending';

export interface AdminTimelineStep {
  key: 'paid' | 'shipped' | 'delivered' | 'release';
  label: string;
  detail: string | null;
  state: TimelineStepState;
}

type RawStep = Omit<AdminTimelineStep, 'state'> & { done: boolean };

const CLOSED_STATUSES: readonly OrderStatus[] = ['COMPLETED', 'CANCELED'];

const joined = (...parts: (string | null)[]) => parts.filter(Boolean).join(' • ');

const dateTimeOf = (iso: string | null) => (iso ? formatOrderDateTime(iso) : null);

function releaseDetailOf({ timeline, releaseDays }: AdminOrderDetail): string | null {
  const { releasedAt, canceledAt, releaseAt } = timeline;
  if (releasedAt) return texts.releasedAt(formatOrderDateTime(releasedAt));
  if (canceledAt) return texts.canceledAt(formatOrderDateTime(canceledAt));
  return releaseAt ? texts.releaseForecast(formatOrderDate(releaseAt), releaseDays) : null;
}

function rawStepsOf(order: AdminOrderDetail): RawStep[] {
  const { paidAt, shippedAt, deliveredAt, releasedAt } = order.timeline;
  const shipped = shippedAt && joined(dateTimeOf(shippedAt), order.shipping.method);
  const delivered = deliveredAt && joined(dateTimeOf(deliveredAt), texts.confirmedByTracking);
  return [
    { key: 'paid', label: texts.paid, done: Boolean(paidAt), detail: dateTimeOf(paidAt) },
    { key: 'shipped', label: texts.shipped, done: Boolean(shippedAt), detail: shipped },
    { key: 'delivered', label: texts.delivered, done: Boolean(deliveredAt), detail: delivered },
    {
      key: 'release',
      label: texts.releaseStep,
      done: Boolean(releasedAt),
      detail: releaseDetailOf(order),
    },
  ];
}

function stateOf(done: boolean, current: boolean): TimelineStepState {
  if (done) return 'done';
  return current ? 'current' : 'pending';
}

export function timelineStepsOf(order: AdminOrderDetail): AdminTimelineStep[] {
  const steps = rawStepsOf(order);
  const closed = CLOSED_STATUSES.includes(order.status);
  const currentIndex = closed ? -1 : steps.findIndex((step) => !step.done);
  return steps.map(({ done, ...step }, index) => ({
    ...step,
    state: stateOf(done, index === currentIndex),
  }));
}
