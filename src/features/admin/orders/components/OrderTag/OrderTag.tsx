import { orderStatusLabels } from '@/features/marketplace';
import { cn } from '@/utils/cn';

import type { OrderFlag } from '../../admin-orders.format';
import { adminOrdersTexts as texts } from '../../admin-orders.labels';
import type { OrderStatus } from '../../admin-orders.types';
import styles from './OrderTag.module.css';

type TagTone = 'muted' | 'blue' | 'cyan' | 'amber' | 'green' | 'red';

const statusTones: Record<OrderStatus, TagTone> = {
  AWAITING_PAYMENT: 'muted',
  PAID: 'blue',
  SHIPPED: 'cyan',
  DELIVERED: 'amber',
  COMPLETED: 'green',
  CANCELED: 'red',
};

const flagTags: Record<OrderFlag, { label: string; tone: TagTone }> = {
  late: { label: texts.late, tone: 'amber' },
  releasePending: { label: texts.releasePending, tone: 'red' },
  problemReported: { label: texts.problemReported, tone: 'red' },
};

function Tag({ tone, children }: { tone: TagTone; children: string }) {
  return (
    <span className={cn(styles.tag, styles[tone])} data-tone={tone}>
      {children}
    </span>
  );
}

export function OrderStatusTag({ status }: { status: OrderStatus }) {
  return <Tag tone={statusTones[status]}>{orderStatusLabels[status]}</Tag>;
}

export function OrderFlagTag({ flag }: { flag: OrderFlag }) {
  const { label, tone } = flagTags[flag];
  return <Tag tone={tone}>{label}</Tag>;
}
