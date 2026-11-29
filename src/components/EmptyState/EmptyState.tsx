import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

import styles from './EmptyState.module.css';

interface EmptyStateProps {
  title: string;
  message?: string;
  children?: ReactNode;
  className?: string;
}

export function EmptyState({ title, message, children, className }: EmptyStateProps) {
  return (
    <div className={cn(styles.empty, className)}>
      <h2 className={styles.title}>{title}</h2>
      {message && <p className={styles.message}>{message}</p>}
      {children}
    </div>
  );
}
