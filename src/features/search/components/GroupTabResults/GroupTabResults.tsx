import type { ReactNode } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { searchLabels } from '../../search.labels';
import { useSearchGroup } from '../../search.queries';
import type { GroupResult, GroupResults, GroupTab } from '../../search.types';
import { AlbumResultCard } from '../AlbumResultCard/AlbumResultCard';
import { GroupResultCard } from '../GroupResultCard/GroupResultCard';
import { ResultsGrid } from '../ResultsGrid/ResultsGrid';
import { UserResultCard } from '../UserResultCard/UserResultCard';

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
  const query = useSearchGroup(tab, term, true);
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  if (isPending) return <LoadingState message={searchLabels.loading} />;
  if (isError) return <ErrorState message={searchLabels.error} />;
  return (
    <ResultsGrid
      label={searchLabels.tab(tab, data.pages[0]?.meta.total ?? 0)}
      columns={columns}
      items={data.pages.flatMap((page) => page.data)}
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
