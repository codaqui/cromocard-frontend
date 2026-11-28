import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { cn } from '@/utils/cn';

import { formatMoney, initialsOf, locationOf, totalOf } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';
import type { CheckoutListing, ShippingOption } from '../../checkout.types';
import styles from './OrderSummary.module.css';

interface OrderSummaryProps {
  listing: CheckoutListing;
  shipping: ShippingOption | null;
  canPay: boolean;
  isPaying: boolean;
  blocked: boolean;
  error: string | null;
  onPay: () => void;
}

function CardRow({ listing }: { listing: CheckoutListing }) {
  const subtitle = [listing.card.albumTitle, listing.card.number && `Nº ${listing.card.number}`]
    .filter(Boolean)
    .join(' • ');
  return (
    <div className={styles.card}>
      {listing.card.frontImageUrl && (
        <img src={listing.card.frontImageUrl} alt="" className={styles.image} />
      )}
      <div className={styles.cardText}>
        <p className={styles.cardName}>{listing.card.name}</p>
        <p className={styles.muted}>{subtitle}</p>
        {listing.condition && (
          <Badge shape="tag" tone="info">
            {listing.condition.name}
          </Badge>
        )}
      </div>
    </div>
  );
}

function SellerRow({ seller }: { seller: CheckoutListing['seller'] }) {
  return (
    <div className={styles.seller}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(seller.username)}
      </span>
      <span className={styles.sellerText}>
        <span className={styles.sellerName}>{seller.username ?? EMPTY_VALUE}</span>
        <span className={styles.muted}>{locationOf(seller.location)}</span>
      </span>
    </div>
  );
}

function Totals({ price, shipping }: { price: string; shipping: ShippingOption | null }) {
  return (
    <dl className={styles.totals}>
      <div className={styles.line}>
        <dt>{texts.card}</dt>
        <dd>{formatMoney(price)}</dd>
      </div>
      <div className={styles.line}>
        <dt>{texts.freight}</dt>
        <dd>{shipping ? formatMoney(shipping.price) : EMPTY_VALUE}</dd>
      </div>
      <div className={cn(styles.line, styles.total)}>
        <dt>{texts.total}</dt>
        <dd>{formatMoney(totalOf(price, shipping?.price ?? null))}</dd>
      </div>
    </dl>
  );
}

type PayActionProps = Omit<OrderSummaryProps, 'listing' | 'shipping'>;

function PayAction({ canPay, isPaying, blocked, error, onPay }: PayActionProps) {
  return (
    <>
      <Button onClick={onPay} disabled={!canPay || isPaying}>
        {isPaying ? texts.paying : texts.pay}
      </Button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.note}>{blocked ? texts.chooseAddress : texts.payNote}</p>
    </>
  );
}

export function OrderSummary({ listing, shipping, ...action }: OrderSummaryProps) {
  return (
    <aside className={styles.summary} aria-label={texts.summary}>
      <h2 className={styles.title}>{texts.summary}</h2>
      <CardRow listing={listing} />
      <SellerRow seller={listing.seller} />
      <Totals price={listing.price} shipping={shipping} />
      <PayAction {...action} />
    </aside>
  );
}
