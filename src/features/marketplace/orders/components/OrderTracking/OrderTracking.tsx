import { formatReaisWithCents } from '@/utils/formatReais';

import { carrierPhraseOf, formatOrderDate } from '../../orders.format';
import { orderDetailTexts as texts } from '../../orders.labels';
import { timelineStepsOf } from '../../orders.timeline';
import type { OrderDetail } from '../../orders.types';
import { CheckoutBlock } from '../CheckoutBlock/CheckoutBlock';
import { OrderTimeline } from '../OrderTimeline/OrderTimeline';
import styles from './OrderTracking.module.css';

function TrackingLink({ order }: { order: OrderDetail }) {
  if (!order.trackingUrl) return null;
  return (
    <a className={styles.link} href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
      {texts.trackDelivery(carrierPhraseOf(order.shippingMethod))}
    </a>
  );
}

function CanceledInfo({ order }: { order: OrderDetail }) {
  return (
    <div className={styles.canceled}>
      <p className={styles.canceledTitle}>{texts.canceled}</p>
      <p className={styles.muted}>{texts.reason(order.cancelReason)}</p>
      {order.refunded && order.refundedAt && (
        <p className={styles.muted}>
          {texts.refunded(
            formatReaisWithCents(order.totalAmount),
            formatOrderDate(order.refundedAt),
          )}
        </p>
      )}
    </div>
  );
}

export function OrderTracking({ order }: { order: OrderDetail }) {
  return (
    <CheckoutBlock title={texts.tracking}>
      {order.status === 'CANCELED' ? (
        <CanceledInfo order={order} />
      ) : (
        <OrderTimeline steps={timelineStepsOf(order)} />
      )}
      <TrackingLink order={order} />
    </CheckoutBlock>
  );
}
