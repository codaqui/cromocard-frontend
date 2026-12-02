import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';

import { searchLabels } from '../../search.labels';
import type { GroupResult } from '../../search.types';
import styles from '../ResultCard/ResultCard.module.css';

interface GroupResultCardProps {
  group: GroupResult;
  onJoin: (group: GroupResult) => void;
}

export function GroupResultCard({ group, onJoin }: GroupResultCardProps) {
  const isOpen = group.accessType === 'OPEN';
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{group.name}</h3>
      <p className={styles.meta}>{searchLabels.members(group.membersCount)}</p>
      <div className={styles.actions}>
        <Badge tone="info" shape="tag">
          {isOpen ? searchLabels.open : searchLabels.closed}
        </Badge>
        <Button className={styles.action} onClick={() => onJoin(group)}>
          {isOpen ? searchLabels.joinGroup : searchLabels.requestEntry}
        </Button>
      </div>
    </article>
  );
}
