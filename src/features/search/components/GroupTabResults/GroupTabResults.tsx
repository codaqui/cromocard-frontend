import type { ReactNode } from 'react';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { searchLabels } from '../../search.labels';
import { useSearchGroup } from '../../search.queries';
import type { GroupResult, GroupResults, GroupTab } from '../../search.types';
import { AlbumResultCard } from '../AlbumResultCard/AlbumResultCard';
import { GroupResultCard } from '../GroupResultCard/GroupResultCard';
import { ResultsGrid } from '../ResultsGrid/ResultsGrid';
import { UserResultCard } from '../UserResultCard/UserResultCard';
import styles from './GroupTabResults.module.css';

interface GroupTabResultsProps {
  tab: GroupTab;
  term: string;
  onJoin: (group: GroupResult) => void;
}

interface TabGridProps<T extends GroupTab> {
  tab: T;
  term: string;
  columns: 2 | 4;
  render: (item: GroupResults[T]) => ReactNode;
}

function TabGrid<T extends GroupTab>({ tab, term, columns, render }: TabGridProps<T>) {
  const query = useSearchGroup(tab, term);
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  if (isPending) return <LoadingState message={searchLabels.loading} />;
  if (isError) return <ErrorState message={searchLabels.error} />;
  const items = data.pages.flatMap((page) => page.data);
  if (items.length === 0)
    return <EmptyState className={styles.empty} title={searchLabels.emptyTitle} />;
  return (
    <ResultsGrid
      label={searchLabels.tabName(tab)}
      columns={columns}
      items={items}
      keyOf={(item) => item.id}
      renderItem={render}
      loadMore={{
        hasMore: hasNextPage,
        isLoading: isFetchingNextPage,
        onLoadMore: () => void fetchNextPage(),
      }}
    />
  );
}

type TabProps = Omit<GroupTabResultsProps, 'tab'>;

const grids: Record<GroupTab, (props: TabProps) => ReactNode> = {
  usuarios: ({ term }) => (
    <TabGrid
      tab="usuarios"
      term={term}
      columns={2}
      render={(user) => <UserResultCard user={user} />}
    />
  ),
  grupos: ({ term, onJoin }) => (
    <TabGrid
      tab="grupos"
      term={term}
      columns={2}
      render={(group) => <GroupResultCard group={group} onJoin={onJoin} />}
    />
  ),
  albuns: ({ term }) => (
    <TabGrid
      tab="albuns"
      term={term}
      columns={2}
      render={(album) => <AlbumResultCard album={album} />}
    />
  ),
};

export function GroupTabResults({ tab, ...props }: GroupTabResultsProps) {
  return grids[tab](props);
}
