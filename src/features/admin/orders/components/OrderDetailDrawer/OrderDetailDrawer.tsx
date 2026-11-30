import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Drawer } from '@/components/Drawer/Drawer';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { orderCodeOf } from '@/features/marketplace';

import { adminOrdersTexts, orderDetailTexts as texts } from '../../admin-orders.labels';
import { useAdminOrder } from '../../admin-orders.queries';
import type { AdminOrderDetail, OrderNotice } from '../../admin-orders.types';
import { CancelRefundDialog } from '../CancelRefundDialog/CancelRefundDialog';
import { OrderStatusTag } from '../OrderTag/OrderTag';
import { ReleaseNowDialog } from '../ReleaseNowDialog/ReleaseNowDialog';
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

interface OrderActionDialogProps {
  order: AdminOrderDetail;
  action: OrderAction;
  onClose: () => void;
  onDone: (notice: OrderNotice) => void;
}

function OrderActionDialog({ action, ...dialog }: OrderActionDialogProps) {
  if (action === 'cancel') return <CancelRefundDialog {...dialog} />;
  return <ReleaseNowDialog {...dialog} />;
}

interface DetailBodyProps {
  order: AdminOrderDetail;
  onDone: (notice: OrderNotice) => void;
}

function DetailBody({ order, onDone }: DetailBodyProps) {
  const [action, setAction] = useState<OrderAction | null>(null);
  return (
    <div className={styles.body}>
      <CardSummary order={order} />
      <TimelineBlock order={order} />
      <PaymentBlock order={order} />
      <ShippingBlock order={order} />
      <ProblemBlock order={order} />
      <PeopleBlock order={order} />
      <OrderActions order={order} onAction={setAction} />
      {action && (
        <OrderActionDialog
          order={order}
          action={action}
          onClose={() => setAction(null)}
          onDone={onDone}
        />
      )}
    </div>
  );
}

interface DetailContentProps {
  query: ReturnType<typeof useAdminOrder>;
  onDone: (notice: OrderNotice) => void;
}

function DetailContent({ query, onDone }: DetailContentProps) {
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
  return <DetailBody order={query.data} onDone={onDone} />;
}

interface OrderDetailDrawerProps {
  orderId: string;
  onClose: () => void;
  onDone: (notice: OrderNotice) => void;
}

export function OrderDetailDrawer({ orderId, onClose, onDone }: OrderDetailDrawerProps) {
  const query = useAdminOrder(orderId);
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
      <DetailContent query={query} onDone={onDone} />
    </Drawer>
  );
}
