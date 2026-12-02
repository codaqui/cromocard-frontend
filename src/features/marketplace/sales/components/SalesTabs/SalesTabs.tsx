import { cn } from '@/utils/cn';

import { salesPeriods, salesTabLabel, salesTabs, salesTexts } from '../../sales.labels';
import type { SalesPeriod, SalesTab, TabCounts } from '../../sales.types';
import styles from './SalesTabs.module.css';

interface SalesTabsProps {
  active: SalesTab;
  counts: TabCounts;
  period: SalesPeriod;
  onTabChange: (tab: SalesTab) => void;
  onPeriodChange: (period: SalesPeriod) => void;
}

interface PeriodSelectProps {
  period: SalesPeriod;
  onChange: (period: SalesPeriod) => void;
}

function PeriodSelect({ period, onChange }: PeriodSelectProps) {
  return (
    <select
      className={styles.period}
      aria-label={salesTexts.periodLabel}
      value={period}
      onChange={(event) => onChange(Number(event.target.value) as SalesPeriod)}
    >
      {salesPeriods.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function SalesTabs({ active, counts, period, onTabChange, onPeriodChange }: SalesTabsProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.tabs} role="group" aria-label={salesTexts.tabsLabel}>
        {salesTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={cn(styles.tab, tab === active && styles.active)}
            aria-pressed={tab === active}
            onClick={() => onTabChange(tab)}
          >
            {salesTabLabel(tab, counts[tab])}
          </button>
        ))}
      </div>
      <PeriodSelect period={period} onChange={onPeriodChange} />
    </div>
  );
}
