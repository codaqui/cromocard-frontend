import { Link } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { groupChatPathFor } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { formatMemberCount, groupInitials } from '../../favorites.format';
import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteGroup } from '../../favorites.types';
import styles from './FavoriteGroupItem.module.css';

interface FavoriteGroupItemProps {
  favorite: FavoriteGroup;
  isRemoving: boolean;
  onRemove: (favorite: FavoriteGroup) => void;
}

function NotificationsState({ muted }: { muted: boolean }) {
  return (
    <div className={styles.notifications}>
      <span className={cn(styles.indicator, !muted && styles.on)} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      <span className={styles.state}>{muted ? t.group.muted : t.group.notificationsOn}</span>
    </div>
  );
}

function GroupIdentity({ group, chatPath }: { group: FavoriteGroup['group']; chatPath: string }) {
  return (
    <>
      <Link to={chatPath} className={styles.avatar} tabIndex={-1} aria-hidden="true">
        {groupInitials(group.name)}
      </Link>
      <Link to={chatPath} className={styles.name}>
        {group.name}
      </Link>
      <p className={styles.members}>{formatMemberCount(group.memberCount)}</p>
    </>
  );
}

export function FavoriteGroupItem({ favorite, isRemoving, onRemove }: FavoriteGroupItemProps) {
  const { group } = favorite;
  const chatPath = groupChatPathFor(group.id);
  return (
    <li className={styles.item}>
      <GroupIdentity group={group} chatPath={chatPath} />
      <NotificationsState muted={favorite.muted} />
      <ButtonLink to={chatPath} className={styles.open}>
        {t.group.openChat}
      </ButtonLink>
      <button
        type="button"
        className={styles.heart}
        aria-label={t.removeFrom(group.name)}
        disabled={isRemoving}
        onClick={() => onRemove(favorite)}
      >
        ♥
      </button>
    </li>
  );
}
