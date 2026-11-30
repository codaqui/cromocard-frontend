import { useParams, useSearchParams } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { listingActionPathFor, listingDetailPathFor, orderPathFor, paths } from '@/routes/paths';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import { orderCodeOf } from '../../checkout.format';
import { paymentResultTexts as texts } from '../../checkout.labels';
import type { OrderResult } from '../../checkout.types';
import {
  PAYMENT_RETURN_PARAM,
  type PaymentView,
  usePaymentResult,
} from '../../hooks/usePaymentResult';
import styles from './PaymentResultPage.module.css';

function Confirmed({ order }: { order: OrderResult }) {
  return (
    <section className={styles.result} aria-labelledby="resultado-pagamento">
      <span className={cn(styles.icon, styles.success)} aria-hidden="true">
        ✓
      </span>
      <h1 id="resultado-pagamento" className={styles.title}>
        {texts.confirmedTitle}
      </h1>
      <p
        className={cn(styles.summary, styles.confirmedSummary)}
      >{`Pedido ${orderCodeOf(order.code)} • ${order.cardName} • ${formatReaisWithCents(order.totalAmount)}`}</p>
      <p className={styles.text}>{texts.confirmedText}</p>
      <div className={styles.actions}>
        <ButtonLink to={orderPathFor(paths.orderDetail, order.id)}>{texts.viewOrder}</ButtonLink>
        <ButtonLink to={paths.search} variant="secondary">
          {texts.keepShopping}
        </ButtonLink>
      </div>
    </section>
  );
}

function Failed({ order }: { order: OrderResult }) {
  return (
    <section className={styles.result} aria-labelledby="resultado-pagamento">
      <span className={cn(styles.icon, styles.warning)} aria-hidden="true">
        !
      </span>
      <h1 id="resultado-pagamento" className={styles.title}>
        {texts.failedTitle}
      </h1>
      <p className={cn(styles.summary, styles.failedSummary)}>
        {texts.failedSummary(orderCodeOf(order.code))}
      </p>
      <p className={styles.text}>{texts.failedText}</p>
      <div className={styles.actions}>
        <ButtonLink to={listingActionPathFor(paths.checkout, order.listingId)}>
          {texts.retry}
        </ButtonLink>
        <ButtonLink to={listingDetailPathFor(order.listingId)} variant="secondary">
          {texts.backToListing}
        </ButtonLink>
      </div>
    </section>
  );
}

function Waiting({ order, slow }: { order: OrderResult; slow: boolean }) {
  return (
    <section className={styles.result} aria-labelledby="resultado-pagamento">
      <span className={cn(styles.icon, styles.pending)} aria-hidden="true" />
      <h1 id="resultado-pagamento" className={styles.title}>
        {texts.waitingTitle}
      </h1>
      <p className={styles.text}>{slow ? texts.slowText : texts.waitingText}</p>
      {slow && (
        <ButtonLink to={orderPathFor(paths.orderDetail, order.id)}>{texts.viewOrder}</ButtonLink>
      )}
    </section>
  );
}

function ResultView({ order, view }: { order: OrderResult | undefined; view: PaymentView }) {
  if (view === 'error') return <ErrorState message={texts.loadError} />;
  if (view === 'loading' || !order) return <LoadingState message={texts.waitingTitle} />;
  if (view === 'confirmed') return <Confirmed order={order} />;
  if (view === 'failed') return <Failed order={order} />;
  return <Waiting order={order} slow={view === 'slow'} />;
}

export function PaymentResultPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { order, view } = usePaymentResult(id, params.get(PAYMENT_RETURN_PARAM));

  // A região fica montada enquanto a view troca, para o leitor de tela anunciar o resultado.
  return (
    <div aria-live="polite">
      <ResultView order={order} view={view} />
    </div>
  );
}
