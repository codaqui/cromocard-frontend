import { type ReactNode, useId } from 'react';

import styles from './SearchSection.module.css';

interface SearchSectionProps {
  title: string;
  seeAllLabel: string;
  onSeeAll: () => void;
  children: ReactNode;
}

export function SearchSection({ title, seeAllLabel, onSeeAll, children }: SearchSectionProps) {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.heading}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button type="button" className={styles.seeAll} onClick={onSeeAll}>
          {seeAllLabel}
        </button>
      </div>
      {children}
    </section>
  );
}
