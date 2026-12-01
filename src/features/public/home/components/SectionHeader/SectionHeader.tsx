import { Link } from 'react-router';

import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  id: string;
  title: string;
  linkLabel: string;
  linkTo: string;
}

export function SectionHeader({ id, title, linkLabel, linkTo }: SectionHeaderProps) {
  return (
    <div className={styles.header}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <Link to={linkTo} className={styles.link}>
        {linkLabel} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
