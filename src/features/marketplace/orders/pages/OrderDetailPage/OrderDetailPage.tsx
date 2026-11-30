import { Link, useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';

import { CheckoutBlock } from '../../components/CheckoutBlock/CheckoutBlock';
import { OrderDetailSummary } from '../../components/OrderDetailSummary/OrderDetailSummary';
import { OrderStatusBadge } from '../../components/OrderStatusBadge/OrderStatusBadge';
import { OrderTracking } from '../../components/OrderTracking/OrderTracking';
import { deliveryAddressOf, orderCodeOf, orderHeadlineOf } from '../../orders.format';
import { orderDetailTexts as texts, statusSubtitleOf } from '../../orders.labels';
import { useOrderDetail } from '../../orders.queries';
import type { OrderDetail } from '../../orders.types';
import styles from './OrderDetailPage.module.css';

function DetailHeader({ order }: { order: OrderDetail }) {
  return (
    <>
      <nav aria-label={texts.breadcrumbLabel} className={styles.breadcrumb}>
        <Link to={paths.myOrders}>{texts.myOrders}</Link> / {orderCodeOf(order.code)}
      </nav>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{orderHeadlineOf(order)}</p>
        <h1 className={styles.title}>{order.card.name}</h1>
        <div className={styles.status}>
          <p className={styles.subtitle}>{statusSubtitleOf(order.status, order.cancelReason)}</p>
          <OrderStatusBadge status={order.status} />
        </div>
      </header>
    </>
  );
}

function DetailBody({ order }: { order: OrderDetail }) {
  return (
    <div className={styles.columns}>
      <div className={styles.main}>
        <OrderTracking order={order} />
        <CheckoutBlock title={texts.address}>
          <p className={styles.address}>{deliveryAddressOf(order)}</p>
        </CheckoutBlock>
      </div>
      <OrderDetailSummary order={order} />
    </div>
  );
}

function NotFound() {
  return (
    <EmptyState title={texts.notFound}>
      <Link to={paths.myOrders}>{texts.myOrders}</Link>
    </EmptyState>
  );
}

export function OrderDetailPage() {
  const { id = '' } = useParams();
  const { data, isPending, error } = useOrderDetail(id);
  if (isPending) return <LoadingState message={texts.loading} />;
  if (error instanceof ApiError && error.status === 404) return <NotFound />;
  if (!data) return <ErrorState message={texts.error} />;
  return (
    <div className={styles.page}>
      <DetailHeader order={data} />
      <DetailBody order={data} />
    </div>
  );
}
