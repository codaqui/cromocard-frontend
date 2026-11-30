import { useId } from 'react';

import { TextField } from '@/components/TextField/TextField';

import { adminOrderPeriods, adminOrdersTexts as texts } from '../../admin-orders.labels';
import type { AdminOrderPeriod } from '../../admin-orders.types';

const SEARCH_MAX_LENGTH = 100;
import styles from './OrdersFilters.module.css';

interface PeriodSelectProps {
  period: AdminOrderPeriod;
  onChange: (period: AdminOrderPeriod) => void;
}

function PeriodSelect({ period, onChange }: PeriodSelectProps) {
  const selectId = useId();
  return (
    <div className={styles.period}>
      <label htmlFor={selectId} className={styles.periodLabel}>
        {texts.periodLabel}
      </label>
      <select
        id={selectId}
        className={styles.periodSelect}
        value={period}
        onChange={(event) => onChange(event.target.value as AdminOrderPeriod)}
      >
        {adminOrderPeriods.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface OrdersFiltersProps {
  search: string;
  period: AdminOrderPeriod;
  onSearchChange: (search: string) => void;
  onPeriodChange: (period: AdminOrderPeriod) => void;
}

export function OrdersFilters({
  search,
  period,
  onSearchChange,
  onPeriodChange,
}: OrdersFiltersProps) {
  return (
    <div className={styles.filters}>
      <div className={styles.search}>
        <TextField
          label={texts.searchLabel}
          hideLabel
          placeholder={texts.searchLabel}
          icon="search"
          type="search"
          maxLength={SEARCH_MAX_LENGTH}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <PeriodSelect period={period} onChange={onPeriodChange} />
    </div>
  );
}
