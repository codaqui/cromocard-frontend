import { Button } from '@/components/Button/Button';
import { FavoriteButton } from '@/features/notifications';
import { cn } from '@/utils/cn';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReais } from '@/utils/formatReais';

import type { ListingActions } from '../../hooks/useListingActions';
import type { ListingDetail } from '../../listing-detail.types';
import styles from './ListingPurchasePanel.module.css';

const AVAILABLE_NOTE =
  'Pagamento retido pela CromoCard até você receber a carta. O frete (Correios ou Jadlog) é calculado no checkout.';
const UNAVAILABLE_NOTE =
  'Este anúncio está esgotado ou pausado pelo vendedor. Veja os outros anúncios desta carta abaixo.';

interface ListingPurchasePanelProps {
  listing: ListingDetail;
  actions: ListingActions;
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={styles.stat}>
      <dt className={styles.label}>{label}</dt>
      <dd className={cn(styles.value, highlight && styles.highlight)}>{value}</dd>
    </div>
  );
}

function BuyButton({ available, actions }: { available: boolean; actions: ListingActions }) {
  if (actions.isOwner) return null;
  if (!available) {
    return (
      <Button variant="secondary" disabled>
        Indisponível
      </Button>
    );
  }
  return <Button onClick={actions.onBuy}>Comprar</Button>;
}

export function ListingPurchasePanel({ listing, actions }: ListingPurchasePanelProps) {
  const available = listing.availability === 'AVAILABLE';
  return (
    <section className={styles.panel} aria-label="Compra">
      <dl className={styles.stats}>
        <Stat label="Preço" value={formatReais(listing.price)} />
        <Stat label="Condição" value={listing.condition?.name ?? EMPTY_VALUE} highlight />
        <Stat label="Disponível" value={String(listing.availableQuantity)} />
      </dl>
      <div className={styles.actions}>
        <BuyButton available={available} actions={actions} />
        <FavoriteButton target="cards" id={listing.card.id} />
      </div>
      <p className={cn(styles.note, !available && styles.warning)}>
        {available ? AVAILABLE_NOTE : UNAVAILABLE_NOTE}
      </p>
    </section>
  );
}
