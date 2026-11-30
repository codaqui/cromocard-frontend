import { cn } from '@/utils/cn';

import { myOrdersTexts as texts, orderTabLabel, orderTabs } from '../../orders.labels';
import type { OrderTab, StatusCounts } from '../../orders.types';
import styles from './OrderStatusTabs.module.css';

interface OrderStatusTabsProps {
  active: OrderTab;
  counts: StatusCounts;
  onChange: (tab: OrderTab) => void;
}

export function OrderStatusTabs({ active, counts, onChange }: OrderStatusTabsProps) {
  return (
    <div className={styles.tabs} role="group" aria-label={texts.tabsLabel}>
      {orderTabs.map((tab) => (
        <button
          key={tab}
          type="button"
          className={cn(styles.tab, tab === active && styles.active)}
          aria-pressed={tab === active}
          onClick={() => onChange(tab)}
        >
          {orderTabLabel(tab, counts[tab])}
        </button>
      ))}
    </div>
  );
}
