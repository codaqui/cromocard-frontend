import { cn } from '@/utils/cn';

import type { AdminTimelineStep } from '../../admin-orders.timeline';
import styles from './AdminOrderTimeline.module.css';

export function AdminOrderTimeline({ steps }: { steps: AdminTimelineStep[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step) => (
        <li key={step.key} className={cn(styles.step, styles[step.state])} data-state={step.state}>
          <span className={styles.dot} aria-hidden="true" />
          <div className={styles.text}>
            <p className={styles.label}>{step.label}</p>
            {step.detail && <p className={styles.detail}>{step.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
