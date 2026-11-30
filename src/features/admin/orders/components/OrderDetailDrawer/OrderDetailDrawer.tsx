import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Drawer } from '@/components/Drawer/Drawer';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { orderCodeOf } from '@/features/marketplace';

import { adminOrdersTexts, orderDetailTexts as texts } from '../../admin-orders.labels';
import { useAdminOrder } from '../../admin-orders.queries';
import type { AdminOrderDetail } from '../../admin-orders.types';
import { OrderStatusTag } from '../OrderTag/OrderTag';
import { type OrderAction, OrderActions } from './OrderActions';
import styles from './OrderDetailDrawer.module.css';
import {
  CardSummary,
  PaymentBlock,
  PeopleBlock,
  ProblemBlock,
  ShippingBlock,
  TimelineBlock,
} from './OrderDetailSections';

interface DetailBodyProps {
  order: AdminOrderDetail;
  onAction: (action: OrderAction) => void;
}

function DetailBody({ order, onAction }: DetailBodyProps) {
  return (
    <div className={styles.body}>
      <CardSummary order={order} />
      <TimelineBlock order={order} />
      <PaymentBlock order={order} />
      <ShippingBlock order={order} />
      <ProblemBlock order={order} />
      <PeopleBlock order={order} />
      <OrderActions order={order} onAction={onAction} />
    </div>
  );
}

interface DetailContentProps {
  query: ReturnType<typeof useAdminOrder>;
  onAction: (action: OrderAction) => void;
}

function DetailContent({ query, onAction }: DetailContentProps) {
  if (query.isPending) return <LoadingState message={texts.loading} />;
  if (query.isError) {
    return (
      <div className={styles.error}>
        <ErrorState title={texts.error} message={query.error.message} />
        <Button variant="secondary" onClick={() => void query.refetch()}>
          {adminOrdersTexts.retry}
        </Button>
      </div>
    );
  }
  return <DetailBody order={query.data} onAction={onAction} />;
}

interface OrderDetailDrawerProps {
  orderId: string;
  onClose: () => void;
}

export function OrderDetailDrawer({ orderId, onClose }: OrderDetailDrawerProps) {
  const query = useAdminOrder(orderId);
  const [, setAction] = useState<OrderAction | null>(null);
  const order = query.data;
  return (
    <Drawer
      open
      title={order ? orderCodeOf(order.code) : texts.kicker}
      eyebrow={order && <p className={styles.kicker}>{texts.kicker}</p>}
      titleAddon={order && <OrderStatusTag status={order.status} />}
      size="confirm"
      onClose={onClose}
    >
      <DetailContent query={query} onAction={setAction} />
    </Drawer>
  );
}
