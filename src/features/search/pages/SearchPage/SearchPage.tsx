import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { PageIntro } from '@/components/PageIntro/PageIntro';
import { Tabs } from '@/components/Tabs/Tabs';
import { LoginRequiredDialog } from '@/features/auth';
import { useAuth } from '@/hooks/useAuth';
import { paths } from '@/routes/paths';

import { AllResults } from '../../components/AllResults/AllResults';
import { CatalogCardsTab } from '../../components/CatalogCardsTab/CatalogCardsTab';
import { GroupTabResults } from '../../components/GroupTabResults/GroupTabResults';
import { searchLabels } from '../../search.labels';
import { useSearchSummary } from '../../search.queries';
import {
  isSearchTerm,
  type SearchState,
  searchParamsFrom,
  searchStateFrom,
} from '../../search.search-params';
import {
  SEARCH_TABS,
  type SearchCounts,
  type SearchSummary,
  type SearchTab,
} from '../../search.types';
import styles from './SearchPage.module.css';

type Update = (next: Partial<SearchState>) => void;

const TOPBAR_FIELD = 'form[role="search"] input[type="search"]';

function NoTerm() {
  useEffect(() => document.querySelector<HTMLInputElement>(TOPBAR_FIELD)?.focus(), []);
  return (
    <div className={styles.page}>
      <PageIntro
        eyebrow={searchLabels.eyebrow}
        title={searchLabels.noTermTitle}
        description={searchLabels.noTermMessage}
      />
    </div>
  );
}

function useJoinGroup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [askLogin, setAskLogin] = useState(false);
  const onJoin = () => (user ? void navigate(paths.communities) : setAskLogin(true));
  const dialog = (
    <LoginRequiredDialog
      open={askLogin}
      onClose={() => setAskLogin(false)}
      message={searchLabels.joinGroupLogin}
    />
  );
  return { onJoin, dialog };
}

const countOf = (tab: SearchTab, counts: SearchCounts) =>
  ({
    tudo: counts.cards + counts.users + counts.groups + counts.albums,
    cartas: counts.cards,
    usuarios: counts.users,
    grupos: counts.groups,
    albuns: counts.albums,
  })[tab];

const isEmpty = ({ counts, listings }: SearchSummary) =>
  listings.length === 0 && countOf('tudo', counts) === 0;

interface ResultsProps {
  state: SearchState;
  summary: SearchSummary;
  update: Update;
}

function TabContent({ state, summary, update }: ResultsProps) {
  const join = useJoinGroup();
  const selectTab = (tab: SearchTab) => update({ tab });
  const content = {
    tudo: () => <AllResults summary={summary} onSelectTab={selectTab} onJoin={join.onJoin} />,
    cartas: () => (
      <CatalogCardsTab
        filters={state.filters}
        onChange={(filters) => update({ filters, term: filters.q ?? state.term })}
      />
    ),
    usuarios: () => <GroupTabResults tab="usuarios" term={state.term} onJoin={join.onJoin} />,
    grupos: () => <GroupTabResults tab="grupos" term={state.term} onJoin={join.onJoin} />,
    albuns: () => <GroupTabResults tab="albuns" term={state.term} onJoin={join.onJoin} />,
  }[state.tab];
  return (
    <>
      {content()}
      {join.dialog}
    </>
  );
}

function Results({ state, summary, update }: ResultsProps) {
  const items = SEARCH_TABS.map((tab) => ({
    id: tab,
    label: searchLabels.tab(tab, countOf(tab, summary.counts)),
  }));
  return (
    <>
      <PageIntro
        eyebrow={searchLabels.eyebrow}
        title={searchLabels.title(state.term)}
        description={searchLabels.summary(summary.counts)}
      />
      <Tabs
        label={searchLabels.tabsLabel}
        items={items}
        activeId={state.tab}
        onChange={(tab) => update({ tab })}
        variant="pills"
      >
        <TabContent state={state} summary={summary} update={update} />
      </Tabs>
    </>
  );
}

function NoResults({ term }: { term: string }) {
  return (
    <>
      <PageIntro
        eyebrow={searchLabels.eyebrow}
        title={searchLabels.title(term)}
        description={searchLabels.zeroResults}
      />
      <EmptyState
        className={styles.empty}
        title={searchLabels.emptyTitle}
        message={searchLabels.emptyMessage}
      />
    </>
  );
}

function SearchResults({ state, update }: { state: SearchState; update: Update }) {
  const { data, isPending, isError } = useSearchSummary(state.term);
  if (isPending) return <LoadingState message={searchLabels.loading} />;
  if (isError) return <ErrorState message={searchLabels.error} />;
  if (isEmpty(data)) return <NoResults term={state.term} />;
  return <Results state={state} summary={data} update={update} />;
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const state = searchStateFrom(params);
  const update: Update = (next) => setParams(searchParamsFrom({ ...state, ...next }));
  if (!isSearchTerm(state.term)) return <NoTerm />;
  return (
    <div className={styles.page}>
      <SearchResults key={state.term} state={state} update={update} />
    </div>
  );
}
