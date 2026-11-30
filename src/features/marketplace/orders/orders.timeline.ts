import { orderDetailTexts as texts } from './orders.labels';
import { formatOrderDate, formatOrderDateTime } from './orders.format';
import type { OrderDetail } from './orders.types';

export type TimelineStepKey = 'paid' | 'shipped' | 'delivered' | 'completed';

export interface TimelineStep {
  key: TimelineStepKey;
  label: string;
  done: boolean;
  detail: string | null;
}

const joined = (...parts: (string | null)[]) => parts.filter(Boolean).join(' • ');

const at = (iso: string | null) => (iso ? formatOrderDateTime(iso) : null);

function paidStep({ timeline }: OrderDetail): TimelineStep {
  const { paidAt } = timeline;
  const detail = paidAt ? joined(at(paidAt), texts.retained) : null;
  return { key: 'paid', label: texts.paid, done: Boolean(paidAt), detail };
}

function shippedStep({ timeline, shippingMethod, trackingCode }: OrderDetail): TimelineStep {
  const { shippedAt } = timeline;
  const code = trackingCode && texts.trackingCode(trackingCode);
  const detail = shippedAt ? joined(at(shippedAt), shippingMethod, code) : null;
  return { key: 'shipped', label: texts.shipped, done: Boolean(shippedAt), detail };
}

function deliveredStep({ timeline }: OrderDetail): TimelineStep {
  const { deliveredAt } = timeline;
  const detail = deliveredAt ? joined(at(deliveredAt), texts.confirmedByCarrier) : null;
  return { key: 'delivered', label: texts.delivered, done: Boolean(deliveredAt), detail };
}

function completedDetail({ timeline, releaseAt }: OrderDetail): string | null {
  if (timeline.releasedAt) return joined(at(timeline.releasedAt), texts.releasedToSeller);
  return releaseAt ? texts.releaseOn(formatOrderDate(releaseAt)) : null;
}

function completedStep(order: OrderDetail): TimelineStep {
  const done = Boolean(order.timeline.releasedAt);
  return { key: 'completed', label: texts.completed, done, detail: completedDetail(order) };
}

export function timelineStepsOf(order: OrderDetail): TimelineStep[] {
  return [paidStep(order), shippedStep(order), deliveredStep(order), completedStep(order)];
}
