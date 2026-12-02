import { EMPTY_VALUE } from '@/utils/emptyValue';

import styles from './UserIdentity.module.css';

interface UserIdentityProps {
  /** Nome de usuário; sem ele, mostra o traço e o avatar com "?". */
  name: string | null;
  /** Linha de apoio, como a cidade - UF. */
  detail?: string | null;
  /** Foto do perfil; sem ela, o avatar mostra as iniciais. */
  avatarUrl?: string | null;
}

function initialsOf(name: string | null): string {
  return (name ?? '?').slice(0, 2).toUpperCase();
}

function Avatar({ name, avatarUrl }: Pick<UserIdentityProps, 'name' | 'avatarUrl'>) {
  if (avatarUrl) return <img className={styles.avatar} src={avatarUrl} alt="" />;
  return (
    <span className={styles.avatar} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}

/** Avatar (foto ou iniciais), o nome de usuário e uma linha de apoio. */
export function UserIdentity({ name, detail, avatarUrl }: UserIdentityProps) {
  return (
    <span className={styles.identity}>
      <Avatar name={name} avatarUrl={avatarUrl} />
      <span className={styles.text}>
        <span className={styles.name}>{name ?? EMPTY_VALUE}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </span>
  );
}
