import { cn } from '@/utils/cn';

import type { AuditActionTone } from '../../audit-logs.labels';
import type { AuditQuickFilter } from '../../audit-logs.types';
import styles from './AuditLogFilters.module.css';

interface QuickFilter {
  preset: AuditQuickFilter;
  label: string;
  tone: AuditActionTone;
}

const QUICK_FILTERS: QuickFilter[] = [
  { preset: 'BANS', label: 'Banimentos', tone: 'danger' },
  { preset: 'GROUP_REMOVALS', label: 'Remoção de grupos', tone: 'warning' },
  { preset: 'ROLE_CHANGES', label: 'Mudança de papel', tone: 'info' },
];

interface QuickFiltersProps {
  active?: AuditQuickFilter;
  shown: number;
  onToggle: (preset: AuditQuickFilter) => void;
}

export function QuickFilters({ active, shown, onToggle }: QuickFiltersProps) {
  return (
    <div className={styles.quickBar}>
      <div role="group" aria-label="Filtros rápidos" className={styles.quickList}>
        <span className={styles.quickLabel}>Filtros rápidos:</span>
        {QUICK_FILTERS.map((filter) => (
          <button
            key={filter.preset}
            type="button"
            aria-pressed={active === filter.preset}
            className={cn(styles.chip, active === filter.preset && styles.chipActive)}
            onClick={() => onToggle(filter.preset)}
          >
            <span className={cn(styles.dot, styles[filter.tone])} aria-hidden="true" />
            {filter.label}
          </button>
        ))}
      </div>
      <p className={styles.summary}>
        Mostrando <strong>{shown}</strong> {shown === 1 ? 'evento' : 'eventos'} nesta página
      </p>
    </div>
  );
}
