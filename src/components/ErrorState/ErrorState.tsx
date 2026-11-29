import { cn } from '@/utils/cn';

import styles from './ErrorState.module.css';

interface ErrorStateProps {
  title?: string;
  message?: string;
  className?: string;
}

export function ErrorState({
  title = 'Algo deu errado',
  message = 'Tente novamente em instantes.',
  className,
}: ErrorStateProps) {
  return (
    <div className={cn(styles.error, className)} role="alert">
      <h2 className={styles.title}>{title}</h2>
      {message && <p>{message}</p>}
    </div>
  );
}
