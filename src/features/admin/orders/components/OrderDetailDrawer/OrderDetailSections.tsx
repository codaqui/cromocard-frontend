import { type ReactNode, useId } from 'react';

import { UserIdentity } from '@/components/UserIdentity/UserIdentity';
import { formatOrderDateTime } from '@/features/marketplace';
import { cn } from '@/utils/cn';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReaisWithCents } from '@/utils/formatReais';

import { buyerLineOf, cardLineOf, sellerLineOf, shortStripeIdOf } from '../../admin-orders.format';
import { orderDetailTexts as texts } from '../../admin-orders.labels';
import { timelineStepsOf } from '../../admin-orders.timeline';
import type { AdminOrderDetail } from '../../admin-orders.types';
import { AdminOrderTimeline } from '../AdminOrderTimeline/AdminOrderTimeline';
import styles from './OrderDetailDrawer.module.css';

interface OrderProps {
  order: AdminOrderDetail;
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section className={styles.block} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.blockTitle}>
        {title}
      </h3>
      {children}
    </section>
  );
}

type ValueTone = 'strong' | 'muted' | 'positive' | 'accent';

interface ValueRowProps {
  label: string;
  value: string;
  tone?: ValueTone;
  title?: string;
}

function ValueRow({ label, value, tone, title }: ValueRowProps) {
  return (
    <div className={cn(styles.row, tone && styles[tone])}>
      <dt>{label}</dt>
      <dd title={title}>{value}</dd>
    </div>
  );
}

export function CardSummary({ order }: OrderProps) {
  const { card } = order;
  return (
    <div className={styles.card}>
      {card.frontImageUrl && <img src={card.frontImageUrl} alt="" className={styles.cardImage} />}
      <div className={styles.cardText}>
        <p className={styles.cardName}>{card.name}</p>
        <p className={styles.cardLine}>{cardLineOf(card)}</p>
      </div>
    </div>
  );
}

export function TimelineBlock({ order }: OrderProps) {
  return (
    <Block title={texts.timeline}>
      <AdminOrderTimeline steps={timelineStepsOf(order)} />
    </Block>
  );
}

function StripeRows({ payment }: Pick<AdminOrderDetail, 'payment'>) {
  const { chargeId, transferId } = payment;
  return (
    <>
      <ValueRow
        label={texts.charge}
        value={chargeId ? shortStripeIdOf(chargeId) : EMPTY_VALUE}
        title={chargeId ?? undefined}
        tone="accent"
      />
      <ValueRow
        label={texts.transfer}
        value={transferId ? shortStripeIdOf(transferId) : texts.awaitingRelease}
        title={transferId ?? undefined}
        tone={transferId ? 'accent' : 'muted'}
      />
    </>
  );
}

export function PaymentBlock({ order }: OrderProps) {
  const { payment } = order;
  const money = formatReaisWithCents;
  return (
    <Block title={texts.payment}>
      <dl className={styles.rows}>
        <ValueRow label={texts.card} value={money(payment.itemsAmount)} />
        <ValueRow
          label={texts.freight(payment.shippingMethod)}
          value={money(payment.shippingAmount)}
        />
        <ValueRow label={texts.total} value={money(payment.totalAmount)} tone="strong" />
        <ValueRow
          label={texts.fee}
          value={texts.feeValue(money(payment.platformFee))}
          tone="muted"
        />
        <ValueRow label={texts.net} value={money(payment.sellerNetAmount)} tone="positive" />
        <StripeRows payment={payment} />
      </dl>
    </Block>
  );
}

export function ShippingBlock({ order }: OrderProps) {
  const { shipping } = order;
  return (
    <Block title={texts.shipping}>
      <dl className={styles.rows}>
        <ValueRow label={texts.service} value={shipping.method} />
        <ValueRow label={texts.trackingCode} value={shipping.trackingCode ?? EMPTY_VALUE} />
      </dl>
      {shipping.trackingUrl && (
        <a
          className={styles.link}
          href={shipping.trackingUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {texts.trackingLink}
        </a>
      )}
    </Block>
  );
}

export function ProblemBlock({ order }: OrderProps) {
  if (!order.problem) return null;
  return (
    <Block title={texts.problem}>
      <p className={styles.problem}>{order.problem.description}</p>
      <p className={styles.note}>
        {texts.reportedAt(formatOrderDateTime(order.problem.reportedAt))}
      </p>
    </Block>
  );
}

export function PeopleBlock({ order }: OrderProps) {
  return (
    <Block title={texts.people}>
      <UserIdentity name={order.buyer.name} detail={buyerLineOf(order.buyer)} />
      <UserIdentity name={order.seller.name} detail={sellerLineOf(order.seller)} />
    </Block>
  );
}
