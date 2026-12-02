import { useState } from 'react';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { Select } from '@/components/Select/Select';
import { Tabs } from '@/components/Tabs/Tabs';
import { paths } from '@/routes/paths';

import { GroupCard } from '../../components/GroupCard/GroupCard';
import { JoinToast } from '../../components/JoinToast/JoinToast';
import { SafetyGuidelines } from '../../components/SafetyGuidelines/SafetyGuidelines';
import { ShareGroupDialog } from '../../components/ShareGroupDialog/ShareGroupDialog';
import { groupSortOptions, groupTabs } from '../../groups.labels';
import { useGroups } from '../../groups.queries';
import type { GroupCardData, GroupListFilters, GroupSort, GroupTab } from '../../groups.types';
import { useJoinGroup } from '../../hooks/useJoinGroup';
import styles from './CommunitiesPage.module.css';

const INITIAL_FILTERS: GroupListFilters = { search: '', tab: 'ALL', sort: 'MOST_ACTIVE', page: 1 };

const emptyMessages: Record<GroupTab, string> = {
  ALL: 'Ainda não há grupos por aqui.',
  MINE: 'Você ainda não participa de nenhum grupo.',
  ADMIN: 'Você ainda não administra nenhum grupo.',
};

function NoGroups({ filters }: { filters: GroupListFilters }) {
  const searched = filters.search !== '';
  return (
    <EmptyState
      title={searched ? 'Nenhum grupo encontrado' : emptyMessages[filters.tab]}
      message={searched ? 'Que tal criar um grupo novo sobre esse tema?' : undefined}
    >
      <ButtonLink to={paths.newGroup}>Criar grupo</ButtonLink>
    </EmptyState>
  );
}

interface GroupListProps {
  filters: GroupListFilters;
  onPageChange: (page: number) => void;
  onShare: (group: GroupCardData) => void;
  joining: ReturnType<typeof useJoinGroup>;
}

function GroupList({ filters, onPageChange, onShare, joining }: GroupListProps) {
  const groups = useGroups(filters);
  if (groups.isPending) return <LoadingState message="Carregando grupos…" />;
  if (groups.isError) return <ErrorState message="Não foi possível carregar os grupos." />;
  const { data, meta } = groups.data;
  if (data.length === 0) return <NoGroups filters={filters} />;
  return (
    <>
      <div className={styles.grid}>
        {data.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            isJoining={joining.joiningId === group.id}
            onJoin={joining.join}
            onShare={onShare}
          />
        ))}
      </div>
      <Pagination {...meta} itemLabel="grupos" onPageChange={onPageChange} />
    </>
  );
}

function PageHeader() {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>Comunidades</h1>
        <p className={styles.subtitle}>
          Encontre grupos de colecionadores e participe das conversas.
        </p>
      </div>
      <ButtonLink to={paths.newGroup}>Criar grupo</ButtonLink>
    </header>
  );
}

function useFilters() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const update = (change: Partial<GroupListFilters>) =>
    setFilters((current) => ({ ...current, page: 1, ...change }));
  return { filters, update };
}

type FiltersState = ReturnType<typeof useFilters>;

function SortSelect({ filters, update }: FiltersState) {
  return (
    <Select
      label="Ordenar por"
      options={groupSortOptions}
      value={filters.sort}
      onChange={(event) => update({ sort: event.target.value as GroupSort })}
    />
  );
}

interface GroupsBoardProps {
  state: FiltersState;
  onShare: (group: GroupCardData) => void;
  joining: ReturnType<typeof useJoinGroup>;
}

function GroupsBoard({ state, onShare, joining }: GroupsBoardProps) {
  const { filters, update } = state;
  return (
    <section className={styles.main} aria-label="Grupos">
      <Tabs
        label="Grupos"
        items={groupTabs}
        activeId={filters.tab}
        onChange={(tab) => update({ tab })}
        actions={<SortSelect {...state} />}
      >
        <GroupList
          filters={filters}
          onPageChange={(page) => update({ page })}
          onShare={onShare}
          joining={joining}
        />
      </Tabs>
    </section>
  );
}

export function CommunitiesPage() {
  const state = useFilters();
  const [sharing, setSharing] = useState<GroupCardData | null>(null);
  const joining = useJoinGroup();
  return (
    <div className={styles.page}>
      <PageHeader />
      <div className={styles.search}>
        <SearchBar
          label="Buscar grupos por nome ou descrição"
          onSearch={(search) => state.update({ search })}
        />
      </div>
      <div className={styles.layout}>
        <GroupsBoard state={state} onShare={setSharing} joining={joining} />
        <SafetyGuidelines />
      </div>
      <ShareGroupDialog group={sharing} onClose={() => setSharing(null)} />
      <JoinToast joining={joining} />
    </div>
  );
}
