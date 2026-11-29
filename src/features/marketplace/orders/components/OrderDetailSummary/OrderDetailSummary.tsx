import { Link } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { orderPathFor, paths } from '@/routes/paths';

import { cardSubtitleOf, sellerLocationOf } from '../../orders.format';
import { orderDetailTexts as texts } from '../../orders.labels';
import type { OrderDetail } from '../../orders.types';
import { SummaryCard, SummarySeller, SummaryTotals } from '../SummaryParts/SummaryParts';
import styles from './OrderDetailSummary.module.css';

function ConfirmReceipt({ orderId }: { orderId: string }) {
  return (
    <>
      <ButtonLink to={orderPathFor(paths.orderConfirmReceipt, orderId)}>
        {texts.confirmReceipt}
      </ButtonLink>
      <p className={styles.note}>
        {texts.supportNotice}
        <Link className={styles.support} to={paths.help}>
          {texts.talkToSupport}
        </Link>
      </p>
    </>
  );
}

export function OrderDetailSummary({ order }: { order: OrderDetail }) {
  return (
    <aside className={styles.summary} aria-label={texts.summary}>
      <h2 className={styles.title}>{texts.summary}</h2>
      <SummaryCard
        name={order.card.name}
        subtitle={cardSubtitleOf(order.card)}
        imageUrl={order.card.frontImageUrl}
        condition={order.card.condition}
      />
      <SummarySeller
        username={order.seller.username ?? order.seller.name}
        location={sellerLocationOf(order.seller)}
      />
      <SummaryTotals
        items={order.itemsAmount}
        shipping={order.shippingAmount}
        total={order.totalAmount}
      />
      {order.canConfirmReceipt && <ConfirmReceipt orderId={order.id} />}
    </aside>
  );
}
