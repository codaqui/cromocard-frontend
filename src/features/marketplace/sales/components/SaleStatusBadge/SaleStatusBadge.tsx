import { cn } from '@/utils/cn';

import { saleStatusLabels } from '../../sales.labels';
import type { SaleStatus } from '../../sales.types';
import styles from './SaleStatusBadge.module.css';

export function SaleStatusBadge({ status }: { status: SaleStatus }) {
  return (
    <span className={cn(styles.badge, styles[status])} data-status={status}>
      {saleStatusLabels[status]}
    </span>
  );
}
