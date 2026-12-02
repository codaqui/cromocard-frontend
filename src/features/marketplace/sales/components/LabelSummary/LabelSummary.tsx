import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import {
  cardTitleOf,
  deliveryLinesOf,
  dimensionsOf,
  senderAddressOf,
  weightOf,
} from '../../sales.format';
import { labelTexts as texts, salesTexts } from '../../sales.labels';
import type { SaleDetail } from '../../sales.types';
import styles from './LabelSummary.module.css';

function CardBlock({ sale }: { sale: SaleDetail }) {
  const released = sale.status === 'COMPLETED';
  return (
    <div className={cn(styles.block, styles.cardBlock)}>
      {sale.card.frontImageUrl ? (
        <img src={sale.card.frontImageUrl} alt="" className={styles.thumb} />
      ) : (
        <span className={styles.thumb} aria-hidden="true" />
      )}
      <div className={styles.stack}>
        <p className={styles.cardTitle}>{cardTitleOf(sale.card)}</p>
        <p className={styles.muted}>
          {texts.buyer(sale.buyer.displayName, formatReaisWithCents(sale.itemsAmount))}
        </p>
        <span className={cn(styles.chip, released && styles.released)}>
          {!released && <Icon name="lock" size={11} />}
          {released ? salesTexts.released : texts.retained}
        </span>
      </div>
    </div>
  );
}

function DeliveryBlock({ address }: { address: SaleDetail['shippingAddress'] }) {
  const [street, city] = deliveryLinesOf(address);
  return (
    <section className={styles.block} aria-label={texts.deliveryAddress}>
      <h3 className={styles.caps}>{texts.deliveryAddress}</h3>
      <p className={cn(styles.strong, styles.name)}>{address.recipientName}</p>
      <p className={styles.muted}>{street}</p>
      <p className={styles.muted}>{city}</p>
    </section>
  );
}

function ShippingBlock({ sale }: { sale: SaleDetail }) {
  return (
    <section className={styles.shipping} aria-label={texts.shippingTitle}>
      <h3 className={styles.shippingTitle}>{texts.shippingTitle}</h3>
      <p className={styles.strong}>
        {texts.shippingLine(sale.shippingMethod, formatReaisWithCents(sale.shippingAmount))}
      </p>
    </section>
  );
}

function PackageBlock({ sale }: { sale: SaleDetail }) {
  const { package: box, sender } = sale;
  return (
    <section className={cn(styles.block, styles.packageBlock)} aria-label={texts.packageTitle}>
      <h3 className={styles.caps}>{texts.packageTitle}</h3>
      <p className={styles.strong}>
        {texts.packageLine(
          dimensionsOf(box),
          weightOf(box),
          formatReaisWithCents(box.declaredValue),
        )}
      </p>
      {sender && <p className={styles.muted}>{texts.sender(senderAddressOf(sender))}</p>}
    </section>
  );
}

export function LabelSummary({ sale }: { sale: SaleDetail }) {
  return (
    <>
      <CardBlock sale={sale} />
      <DeliveryBlock address={sale.shippingAddress} />
      <ShippingBlock sale={sale} />
      <PackageBlock sale={sale} />
    </>
  );
}

export function LabelNotice({ sale }: { sale: SaleDetail }) {
  return (
    <p className={styles.notice}>
      {texts.notice(formatReaisWithCents(sale.netAmount), sale.releaseDays)}
    </p>
  );
}
