import { cn } from '@/utils/cn';

import { adminOrderTabLabel, adminOrdersTexts as texts } from '../../admin-orders.labels';
import {
  ADMIN_ORDER_TABS,
  type AdminOrderCounts,
  type AdminOrderTab,
} from '../../admin-orders.types';
import styles from './OrdersTabs.module.css';

interface OrdersTabsProps {
  active: AdminOrderTab;
  counts?: AdminOrderCounts;
  onChange: (tab: AdminOrderTab) => void;
}

export function OrdersTabs({ active, counts, onChange }: OrdersTabsProps) {
  return (
    <div className={styles.tabs} role="group" aria-label={texts.tabsLabel}>
      {ADMIN_ORDER_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          className={cn(styles.tab, tab === active && styles.active)}
          aria-pressed={tab === active}
          onClick={() => onChange(tab)}
        >
          {adminOrderTabLabel(tab, counts?.[tab])}
        </button>
      ))}
    </div>
  );
}
