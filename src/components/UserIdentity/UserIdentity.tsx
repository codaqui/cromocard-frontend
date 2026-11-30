import { EMPTY_VALUE } from '@/utils/emptyValue';

import styles from './UserIdentity.module.css';

interface UserIdentityProps {
  /** Nome de usuário; sem ele, mostra o traço e o avatar com "?". */
  name: string | null;
  /** Linha de apoio, como a cidade - UF. */
  detail?: string | null;
}

function initialsOf(name: string | null): string {
  return (name ?? '?').slice(0, 2).toUpperCase();
}

/** Avatar com as iniciais, o nome de usuário e uma linha de apoio. */
export function UserIdentity({ name, detail }: UserIdentityProps) {
  return (
    <span className={styles.identity}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(name)}
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{name ?? EMPTY_VALUE}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </span>
  );
}
