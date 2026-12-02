import { useParams } from 'react-router';

import { Badge } from '@/components/Badge/Badge';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { UnderConstructionPage } from '@/components/UnderConstructionPage/UnderConstructionPage';

import { JoinButton } from '../../components/GroupCard/GroupCard';
import { JoinToast } from '../../components/JoinToast/JoinToast';
import { accessTypeDescriptions, memberCountLabel } from '../../groups.labels';
import { useGroup } from '../../groups.queries';
import type { GroupDetail } from '../../groups.types';
import { useJoinGroup } from '../../hooks/useJoinGroup';
import styles from './GroupPage.module.css';

function GroupSections({ group }: { group: GroupDetail }) {
  return (
    <div className={styles.sections}>
      <section className={styles.section} aria-labelledby="group-about">
        <h2 id="group-about">Sobre</h2>
        <p>{group.description ?? 'Este grupo ainda não tem descrição.'}</p>
      </section>
      <section className={styles.section} aria-labelledby="group-admins">
        <h2 id="group-admins">Administração</h2>
        <ul className={styles.admins}>
          {group.admins.map((admin) => (
            <li key={admin.id}>{admin.name}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function GroupHeading({ group }: { group: GroupDetail }) {
  return (
    <>
      <Badge tone={group.accessType === 'OPEN' ? 'success' : 'info'}>
        {accessTypeDescriptions[group.accessType]}
      </Badge>
      <h1 className={styles.title}>{group.name}</h1>
      <p className={styles.members}>{memberCountLabel(group.memberCount)}</p>
    </>
  );
}

function GroupPreview({ group }: { group: GroupDetail }) {
  const joining = useJoinGroup();
  return (
    <article className={styles.page} aria-label={group.name}>
      <header className={styles.header}>
        <GroupHeading group={group} />
        <div className={styles.actions}>
          <JoinButton
            group={group}
            isJoining={joining.joiningId === group.id}
            onJoin={joining.join}
          />
        </div>
      </header>
      <GroupSections group={group} />
      <JoinToast joining={joining} />
    </article>
  );
}

export function GroupPage() {
  const { id = '' } = useParams();
  const group = useGroup(id);
  if (group.isPending) return <LoadingState message="Carregando grupo…" />;
  if (group.isError) return <ErrorState title="Grupo indisponível" message={group.error.message} />;
  if (group.data.myRole) return <UnderConstructionPage title={group.data.name} story="CCD044" />;
  return <GroupPreview group={group.data} />;
}
