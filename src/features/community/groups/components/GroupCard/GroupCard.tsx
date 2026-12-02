import { Link } from 'react-router';

import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import { groupPathFor } from '@/routes/paths';

import { accessTypeLabels, memberCountLabel, PENDING_LABEL } from '../../groups.labels';
import type { GroupCardData } from '../../groups.types';
import { GroupMuteBell } from '../GroupMuteBell/GroupMuteBell';
import styles from './GroupCard.module.css';

export interface GroupActionsProps {
  group: GroupCardData;
  isJoining: boolean;
  onJoin: (groupId: string) => void;
  onShare: (group: GroupCardData) => void;
}

export function JoinButton({ group, isJoining, onJoin }: Omit<GroupActionsProps, 'onShare'>) {
  if (group.myJoinRequest?.status === 'PENDING') {
    return <Button disabled>{PENDING_LABEL}</Button>;
  }
  const label = group.accessType === 'OPEN' ? 'Entrar no grupo' : 'Solicitar entrada';
  return (
    <Button disabled={isJoining} onClick={() => onJoin(group.id)}>
      {isJoining ? 'Enviando…' : label}
    </Button>
  );
}

function GroupActions({ group, isJoining, onJoin, onShare }: GroupActionsProps) {
  if (!group.myRole) return <JoinButton group={group} isJoining={isJoining} onJoin={onJoin} />;
  return (
    <>
      <ButtonLink to={groupPathFor(group.id)}>Abrir grupo</ButtonLink>
      <Button variant="secondary" onClick={() => onShare(group)}>
        <Icon name="link" size={18} />
        Compartilhar
      </Button>
    </>
  );
}

function GroupBadges({ group }: { group: GroupCardData }) {
  return (
    <div className={styles.badges}>
      <Badge tone={group.accessType === 'OPEN' ? 'success' : 'info'}>
        {accessTypeLabels[group.accessType]}
      </Badge>
      {group.myRole && <Badge tone="neutral">Membro</Badge>}
      {group.myJoinRequest?.status === 'PENDING' && <Badge tone="warning">{PENDING_LABEL}</Badge>}
    </div>
  );
}

export function GroupCard(props: GroupActionsProps) {
  const { group } = props;
  return (
    <article className={styles.card} aria-label={group.name}>
      <div className={styles.top}>
        <GroupBadges group={group} />
        {group.myRole && <GroupMuteBell group={group} />}
      </div>
      <h3 className={styles.name}>
        <Link to={groupPathFor(group.id)}>{group.name}</Link>
      </h3>
      {group.description && <p className={styles.description}>{group.description}</p>}
      <p className={styles.members}>
        <Icon name="peopleOutline" size={16} />
        {memberCountLabel(group.memberCount)}
      </p>
      <div className={styles.actions}>
        <GroupActions {...props} />
      </div>
    </article>
  );
}
