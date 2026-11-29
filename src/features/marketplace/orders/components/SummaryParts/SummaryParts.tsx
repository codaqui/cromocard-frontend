import { Badge } from '@/components/Badge/Badge';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { cn } from '@/utils/cn';

import { formatMoney, initialsOf } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';
import styles from './SummaryParts.module.css';

interface SummaryCardProps {
  name: string;
  subtitle: string;
  imageUrl: string | null;
  condition: string | null;
}

export function SummaryCard({ name, subtitle, imageUrl, condition }: SummaryCardProps) {
  return (
    <div className={styles.card}>
      {imageUrl && <img src={imageUrl} alt="" className={styles.image} />}
      <div className={styles.cardText}>
        <p className={styles.cardName}>{name}</p>
        <p className={styles.muted}>{subtitle}</p>
        {condition && (
          <Badge shape="tag" tone="info">
            {condition}
          </Badge>
        )}
      </div>
    </div>
  );
}

export function SummarySeller({
  username,
  location,
}: {
  username: string | null;
  location: string | null;
}) {
  return (
    <div className={styles.seller}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(username)}
      </span>
      <span className={styles.sellerText}>
        <span className={styles.sellerName}>{username ?? EMPTY_VALUE}</span>
        <span className={styles.muted}>{location}</span>
      </span>
    </div>
  );
}

interface SummaryTotalsProps {
  items: string;
  shipping: string | null;
  total: string;
}

export function SummaryTotals({ items, shipping, total }: SummaryTotalsProps) {
  return (
    <dl className={styles.totals}>
      <div className={styles.line}>
        <dt>{texts.card}</dt>
        <dd>{formatMoney(items)}</dd>
      </div>
      <div className={styles.line}>
        <dt>{texts.freight}</dt>
        <dd>{shipping ? formatMoney(shipping) : EMPTY_VALUE}</dd>
      </div>
      <div className={cn(styles.line, styles.total)}>
        <dt>{texts.total}</dt>
        <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
