import { useState } from 'react';

import { Icon } from '@/components/Icon/Icon';

import styles from './CardThumb.module.css';

export function CardThumb({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={styles.placeholder} role="img" aria-label={alt}>
        <Icon name="cards" size={32} />
      </div>
    );
  }
  return (
    <img
      className={styles.image}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
