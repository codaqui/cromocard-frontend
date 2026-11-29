import { Link } from 'react-router';

import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden';
import { orderPathFor, paths } from '@/routes/paths';

import { myOrdersTexts as texts } from '../../orders.labels';
import { formatMoney, formatOrderDate, orderCodeOf, sellerHandleOf } from '../../orders.format';
import type { OrderListItem } from '../../orders.types';
import { OrderStatusBadge } from '../OrderStatusBadge/OrderStatusBadge';
import styles from './OrdersTable.module.css';

function CardCell({ card }: { card: OrderListItem['card'] }) {
  return (
    <span className={styles.card}>
      {card.frontImageUrl ? (
        <img src={card.frontImageUrl} alt="" className={styles.thumb} />
      ) : (
        <span className={styles.thumb} aria-hidden="true" />
      )}
      <span className={styles.cardName}>{card.name}</span>
    </span>
  );
}

function ViewOrderCell({ orderId }: { orderId: string }) {
  return (
    <td className={styles.action}>
      <Link className={styles.view} to={orderPathFor(paths.orderDetail, orderId)}>
        {texts.viewOrder}
      </Link>
    </td>
  );
}

function OrderRow({ order }: { order: OrderListItem }) {
  const [, , seller, date, total, status] = texts.columns;
  return (
    <tr className={styles.row}>
      <td className={styles.code}>{orderCodeOf(order.code)}</td>
      <td className={styles.cardCell}>
        <CardCell card={order.card} />
      </td>
      <td className={styles.muted} data-label={seller}>
        {sellerHandleOf(order.seller)}
      </td>
      <td className={styles.muted} data-label={date}>
        {formatOrderDate(order.createdAt)}
      </td>
      <td className={styles.total} data-label={total}>
        {formatMoney(order.totalAmount)}
      </td>
      <td data-label={status}>
        <OrderStatusBadge status={order.status} />
      </td>
      <ViewOrderCell orderId={order.id} />
    </tr>
  );
}

export function OrdersTable({ orders }: { orders: OrderListItem[] }) {
  return (
    <div className={styles.frame}>
      <table className={styles.table} aria-label={texts.tableLabel}>
        <thead>
          <tr className={styles.head}>
            {texts.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
            <th scope="col">
              <VisuallyHidden>{texts.viewOrder}</VisuallyHidden>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
