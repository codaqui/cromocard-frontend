import { Link } from 'react-router';

import { EMPTY_VALUE } from '@/utils/emptyValue';

import styles from './UserIdentity.module.css';

interface UserIdentityProps {
  /** Nome de usuário; sem ele, mostra o traço e o avatar com "?". */
  name: string | null;
  /** Linha de apoio, como a cidade - UF. */
  detail?: string | null;
  /** Foto do perfil; sem ela, o avatar mostra as iniciais. */
  avatarUrl?: string | null;
  /** Com ele, o nome vira link (ex.: perfil público). */
  href?: string;
}

function initialsOf(name: string | null): string {
  return (name ?? '?').slice(0, 2).toUpperCase();
}

function NameOf({ name, href }: Pick<UserIdentityProps, 'name' | 'href'>) {
  const label = name ?? EMPTY_VALUE;
  if (!href) return <span className={styles.name}>{label}</span>;
  return (
    <Link to={href} className={`${styles.name} ${styles.link}`}>
      {label}
    </Link>
  );
}

function Avatar({ name, avatarUrl }: Pick<UserIdentityProps, 'name' | 'avatarUrl'>) {
  if (avatarUrl) return <img className={styles.avatar} src={avatarUrl} alt="" />;
  return (
    <span className={styles.avatar} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}

/** Avatar (foto ou iniciais), o nome de usuário, que vira link com o href, e uma linha de apoio. */
export function UserIdentity({ name, detail, avatarUrl, href }: UserIdentityProps) {
  return (
    <span className={styles.identity}>
      <Avatar name={name} avatarUrl={avatarUrl} />
      <span className={styles.text}>
        <NameOf name={name} href={href} />
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </span>
  );
}
