import { Button } from '@/components/Button/Button';

import { orderDetailTexts as texts } from '../../admin-orders.labels';
import type { AdminOrderDetail, OrderStatus } from '../../admin-orders.types';
import styles from './OrderDetailDrawer.module.css';

export type OrderAction = 'cancel' | 'release';

const CLOSED_STATUSES: readonly OrderStatus[] = ['COMPLETED', 'CANCELED'];

interface OrderActionsProps {
  order: AdminOrderDetail;
  onAction: (action: OrderAction) => void;
}

function ActionButtons({ order, onAction }: OrderActionsProps) {
  const { canCancel, canRelease } = order.actions;
  return (
    <div className={styles.actions}>
      <div className={styles.buttons}>
        {canCancel && (
          <Button variant="secondary" className={styles.cancel} onClick={() => onAction('cancel')}>
            {texts.cancel}
          </Button>
        )}
        {canRelease && (
          <Button className={styles.release} onClick={() => onAction('release')}>
            {texts.release}
          </Button>
        )}
      </div>
      <p className={styles.note}>{texts.actionsNote}</p>
    </div>
  );
}

export function OrderActions({ order, onAction }: OrderActionsProps) {
  const { canCancel, canRelease } = order.actions;
  if (canCancel || canRelease) return <ActionButtons order={order} onAction={onAction} />;
  if (CLOSED_STATUSES.includes(order.status))
    return <p className={styles.closed}>{texts.closed}</p>;
  return null;
}
