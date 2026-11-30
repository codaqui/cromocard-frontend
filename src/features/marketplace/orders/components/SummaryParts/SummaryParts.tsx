import { Badge } from '@/components/Badge/Badge';
import { UserIdentity } from '@/components/UserIdentity/UserIdentity';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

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
      <UserIdentity name={username} detail={location} />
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
        <dd>{formatReaisWithCents(items)}</dd>
      </div>
      <div className={styles.line}>
        <dt>{texts.freight}</dt>
        <dd>{shipping ? formatReaisWithCents(shipping) : EMPTY_VALUE}</dd>
      </div>
      <div className={cn(styles.line, styles.total)}>
        <dt>{texts.total}</dt>
        <dd>{formatReaisWithCents(total)}</dd>
      </div>
    </dl>
  );
}
