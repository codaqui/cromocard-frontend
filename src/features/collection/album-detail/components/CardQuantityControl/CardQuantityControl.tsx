import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import styles from './CardQuantityControl.module.css';

/** Mostra a quantidade; o "−" e o "+" ganham ação na CCD017 e na CCD018 (L12). */
export function CardQuantityControl({ quantity }: { quantity: number }) {
  return (
    <div className={cn(styles.quantity, quantity === 0 && styles.empty)}>
      <span className={styles.label}>{texts.quantity}</span>
      <button type="button" className={styles.step} disabled aria-label={texts.decrease}>
        <Icon name="remove" size={16} />
      </button>
      <output className={styles.value} aria-label={`${texts.quantity} ${String(quantity)}`}>
        {quantity}
      </output>
      <button type="button" className={styles.step} disabled aria-label={texts.increase}>
        <Icon name="add" size={16} />
      </button>
    </div>
  );
}
