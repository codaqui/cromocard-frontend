import { type ReactNode, useId } from 'react';

import styles from './CheckoutBlock.module.css';

interface CheckoutBlockProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function CheckoutBlock({ title, hint, children }: CheckoutBlockProps) {
  const titleId = useId();
  return (
    <section className={styles.block} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {hint && <p className={styles.hint}>{hint}</p>}
      {children}
    </section>
  );
}
