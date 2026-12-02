import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { UserIdentity } from '@/components/UserIdentity/UserIdentity';
import { publicProfilePathFor } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { searchLabels } from '../../search.labels';
import type { UserResult } from '../../search.types';
import styles from '../ResultCard/ResultCard.module.css';

export function UserResultCard({ user }: { user: UserResult }) {
  const sales = user.salesCount === null ? null : searchLabels.sales(user.salesCount);
  return (
    <article className={cn(styles.card, styles.row)}>
      <UserIdentity name={user.username} detail={sales} avatarUrl={user.avatarUrl} />
      <ButtonLink
        variant="secondary"
        className={styles.action}
        to={publicProfilePathFor(user.id)}
        aria-label={`${searchLabels.seeProfile} de ${user.username ?? ''}`}
      >
        {searchLabels.seeProfile}
      </ButtonLink>
    </article>
  );
}
