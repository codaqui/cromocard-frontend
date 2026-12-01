import type { ReactNode } from 'react';
import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';

import styles from './AlbumsPrompt.module.css';

interface AlbumsPromptProps {
  icon: IconName;
  title: string;
  message: string;
  children: ReactNode;
}

export function AlbumsPrompt({ icon, title, message, children }: AlbumsPromptProps) {
  const titleId = useId();

  return (
    <section className={styles.prompt} aria-labelledby={titleId}>
      <span className={styles.icon}>
        <Icon name={icon} size={28} />
      </span>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <p className={styles.message}>{message}</p>
      <div className={styles.actions}>{children}</div>
    </section>
  );
}
