import { Button } from '@/components/Button/Button';
import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden';
import { formatOrderDate, orderCodeOf } from '@/features/marketplace';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import { flagsOf, personHandleOf, soldByOf, statusDetailTextOf } from '../../admin-orders.format';
import { adminOrdersTexts as texts } from '../../admin-orders.labels';
import type { AdminOrderListItem } from '../../admin-orders.types';
import { OrderFlagTag, OrderStatusTag } from '../OrderTag/OrderTag';
import styles from './AdminOrdersTable.module.css';

function OrderStatusCell({ order }: { order: AdminOrderListItem }) {
  const detail = statusDetailTextOf(order.statusDetail);
  return (
    <div className={styles.status}>
      <div className={styles.tags}>
        <OrderStatusTag status={order.status} />
        {flagsOf(order).map((flag) => (
          <OrderFlagTag key={flag} flag={flag} />
        ))}
      </div>
      {detail && <span className={styles.muted}>{detail}</span>}
    </div>
  );
}

function CardCell({ card }: { card: AdminOrderListItem['card'] }) {
  return (
    <div className={styles.card}>
      {card.frontImageUrl ? (
        <img src={card.frontImageUrl} alt="" className={styles.image} />
      ) : (
        <span className={styles.image} aria-hidden="true" />
      )}
      <span className={styles.strong}>{card.name}</span>
    </div>
  );
}

function PeopleCell({ order }: { order: AdminOrderListItem }) {
  return (
    <td className={cn(styles.stack, styles.people)}>
      <span className={styles.person}>{personHandleOf(order.buyer)}</span>
      <span className={styles.muted}>{soldByOf(order.seller)}</span>
    </td>
  );
}

interface OrderRowProps {
  order: AdminOrderListItem;
  onView: (id: string) => void;
}

function ViewCell({ order, onView }: OrderRowProps) {
  return (
    <td>
      <Button
        variant="secondary"
        className={styles.view}
        aria-label={texts.viewLabel(orderCodeOf(order.code))}
        onClick={() => onView(order.id)}
      >
        {texts.view}
      </Button>
    </td>
  );
}

function OrderRow({ order, onView }: OrderRowProps) {
  return (
    <tr>
      <td className={styles.stack}>
        <span className={styles.strong}>{orderCodeOf(order.code)}</span>
        <span className={styles.muted}>{formatOrderDate(order.createdAt)}</span>
      </td>
      <td>
        <CardCell card={order.card} />
      </td>
      <PeopleCell order={order} />
      <td className={styles.strong}>{formatReaisWithCents(order.totalAmount)}</td>
      <td>
        <OrderStatusCell order={order} />
      </td>
      <ViewCell order={order} onView={onView} />
    </tr>
  );
}

interface AdminOrdersTableProps {
  orders: AdminOrderListItem[];
  onView: (id: string) => void;
}

export function AdminOrdersTable({ orders, onView }: AdminOrdersTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table} aria-label={texts.panelTitle}>
        <thead>
          <tr>
            {texts.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
            <th scope="col">
              <VisuallyHidden>{texts.actionsColumn}</VisuallyHidden>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} onView={onView} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
