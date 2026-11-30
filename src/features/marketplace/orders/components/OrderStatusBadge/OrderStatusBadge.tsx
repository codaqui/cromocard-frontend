import { cn } from '@/utils/cn';

import type { OrderStatus } from '../../checkout.types';
import { orderStatusLabels } from '../../orders.labels';
import styles from './OrderStatusBadge.module.css';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn(styles.badge, styles[status])} data-status={status}>
      {orderStatusLabels[status]}
    </span>
  );
}
