import { cn } from '@/utils/cn';

import type { TimelineStep } from '../../orders.timeline';
import styles from './OrderTimeline.module.css';

function StepMark({ done }: { done: boolean }) {
  return (
    <span className={cn(styles.mark, done && styles.done)} aria-hidden="true">
      {done ? '✓' : '•'}
    </span>
  );
}

export function OrderTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step) => (
        <li key={step.key} className={styles.step} data-done={step.done}>
          <StepMark done={step.done} />
          <div className={styles.text}>
            <p className={styles.label}>{step.label}</p>
            {step.detail && <p className={styles.detail}>{step.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
