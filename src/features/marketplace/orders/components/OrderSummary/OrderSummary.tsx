import { Button } from '@/components/Button/Button';

import { locationOf, totalOf } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';
import type { CheckoutListing, ShippingOption } from '../../checkout.types';
import { SummaryCard, SummarySeller, SummaryTotals } from '../SummaryParts/SummaryParts';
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

function cardSubtitleOf({ card }: CheckoutListing): string {
  return [card.albumTitle, card.number && `Nº ${card.number}`].filter(Boolean).join(' • ');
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
      <SummaryCard
        name={listing.card.name}
        subtitle={cardSubtitleOf(listing)}
        imageUrl={listing.card.frontImageUrl}
        condition={listing.condition?.name ?? null}
      />
      <SummarySeller
        username={listing.seller.username}
        location={locationOf(listing.seller.location)}
      />
      <SummaryTotals
        items={listing.price}
        shipping={shipping?.price ?? null}
        total={totalOf(listing.price, shipping?.price ?? null)}
      />
      <PayAction {...action} />
    </aside>
  );
}
