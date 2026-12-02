import { cn } from '@/utils/cn';

import styles from './Switch.module.css';

interface SwitchProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  /** `sm` (40 × 22 px, bolinha branca) para o interruptor do modal Compartilhar coleção (1160-9616). */
  size?: 'md' | 'sm';
  onChange: (checked: boolean) => void;
}

export function Switch({ label, checked, disabled = false, size = 'md', onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      className={cn(styles.switch, size === 'sm' && styles.sm, checked && styles.on)}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.thumb} aria-hidden="true" />
    </button>
  );
}
