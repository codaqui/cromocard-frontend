import { Link } from 'react-router';

import { EMPTY_VALUE } from '@/utils/emptyValue';

import styles from './UserIdentity.module.css';

interface UserIdentityProps {
  /** Nome de usuário; sem ele, mostra o traço e o avatar com "?". */
  name: string | null;
  /** Linha de apoio, como a cidade - UF. */
  detail?: string | null;
  /** Com ele, o nome vira link (ex.: perfil público). */
  href?: string;
}

function initialsOf(name: string | null): string {
  return (name ?? '?').slice(0, 2).toUpperCase();
}

/** Avatar com as iniciais, o nome de usuário e uma linha de apoio. */
function NameOf({ name, href }: Pick<UserIdentityProps, 'name' | 'href'>) {
  const label = name ?? EMPTY_VALUE;
  if (!href) return <span className={styles.name}>{label}</span>;
  return (
    <Link to={href} className={`${styles.name} ${styles.link}`}>
      {label}
    </Link>
  );
}

export function UserIdentity({ name, detail, href }: UserIdentityProps) {
  return (
    <span className={styles.identity}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(name)}
      </span>
      <span className={styles.text}>
        <NameOf name={name} href={href} />
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </span>
  );
}
