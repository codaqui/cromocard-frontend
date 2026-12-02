import { formatDay } from '../../sales.format';
import { labelTexts as texts } from '../../sales.labels';
import styles from './LabelGeneratedView.module.css';

interface LabelGeneratedViewProps {
  trackingCode: string;
  shippingMethod: string;
  postBy?: string | null;
}

export function LabelGeneratedView({
  trackingCode,
  shippingMethod,
  postBy,
}: LabelGeneratedViewProps) {
  return (
    <section className={styles.tracking} aria-label={texts.trackingTitle}>
      <h3 className={styles.caps}>{texts.trackingTitle}</h3>
      <p className={styles.code}>{texts.trackingLine(trackingCode, shippingMethod)}</p>
      {postBy !== undefined && (
        <p className={styles.instruction}>
          {postBy ? texts.postBy(formatDay(postBy)) : texts.postNow}
        </p>
      )}
    </section>
  );
}
