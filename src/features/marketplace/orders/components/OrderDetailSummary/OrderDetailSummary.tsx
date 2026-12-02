import { Button } from '@/components/Button/Button';

import { cardSubtitleOf, sellerLocationOf } from '../../orders.format';
import { orderDetailTexts as texts } from '../../orders.labels';
import type { OrderDetail } from '../../orders.types';
import { SummaryCard, SummarySeller, SummaryTotals } from '../SummaryParts/SummaryParts';
import styles from './OrderDetailSummary.module.css';

interface OrderDetailSummaryProps {
  order: OrderDetail;
  onConfirmReceipt: () => void;
  onReportProblem: () => void;
}

function ProblemNotice({ onReportProblem }: Pick<OrderDetailSummaryProps, 'onReportProblem'>) {
  return (
    <p className={styles.note}>
      {texts.supportNotice}
      <button type="button" className={styles.reportProblem} onClick={onReportProblem}>
        {texts.reportProblem}
      </button>
    </p>
  );
}

function SummaryActions({ order, onConfirmReceipt, onReportProblem }: OrderDetailSummaryProps) {
  return (
    <>
      {order.canConfirmReceipt && (
        <Button onClick={onConfirmReceipt}>{texts.confirmReceipt}</Button>
      )}
      {order.canReportProblem && <ProblemNotice onReportProblem={onReportProblem} />}
    </>
  );
}

export function OrderDetailSummary({ order, ...actions }: OrderDetailSummaryProps) {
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
      <SummaryActions order={order} {...actions} />
    </aside>
  );
}
