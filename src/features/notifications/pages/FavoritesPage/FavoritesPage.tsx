import { Toast } from '@/components/Toast/Toast';

import { CentralFeedbackProvider } from '../../components/CentralFeedback/CentralFeedback';
import { LoadMore } from '../../components/NotificationList/NotificationList';
import { NotificationsHeader } from '../../components/NotificationsHeader/NotificationsHeader';
import { NotificationTabs } from '../../components/NotificationTabs/NotificationTabs';
import { useNotifications } from '../../notifications.queries';
import {
  FavoriteCardsList,
  FavoriteCardsState,
} from '../../favorites/components/FavoriteCardsList/FavoriteCardsList';
import { FavoritesToolbar } from '../../favorites/components/FavoritesToolbar/FavoritesToolbar';
import { useFavoritesSummary } from '../../favorites/favorites.queries';
import { useFavoriteCardsPage } from '../../favorites/hooks/useFavoriteCardsPage';
import styles from './FavoritesPage.module.css';

type CardsPage = ReturnType<typeof useFavoriteCardsPage>;

function MoreFavorites({ list }: { list: CardsPage['list'] }) {
  if (!list.hasNextPage) return null;
  return <LoadMore isLoading={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()} />;
}

function FavoriteCardsContent({ page }: { page: CardsPage }) {
  const { list } = page;
  if (!list.data) return <FavoriteCardsState isError={list.isError} />;
  return (
    <>
      <FavoriteCardsList
        favorites={list.data.pages.flatMap(({ data }) => data)}
        isSearching={page.isSearching}
        removingId={page.removingId}
        onRemove={page.remove}
      />
      <MoreFavorites list={list} />
    </>
  );
}

export function FavoritesPage() {
  const page = useFavoriteCardsPage();
  const summary = useFavoritesSummary().data;
  const unread = useNotifications('ALL', 1).data?.pages[0]?.meta.counts.UNREAD;
  return (
    <CentralFeedbackProvider>
      <div className={styles.page}>
        <NotificationsHeader unread={unread} saved={summary?.total} />
        <NotificationTabs active="favorites" unread={unread} saved={summary?.total} />
        <section className={styles.panel} aria-label="Meus Favoritos">
          <FavoritesToolbar summary={summary} search={page.search} onSearch={page.setSearch} />
          <FavoriteCardsContent page={page} />
        </section>
        <Toast
          message={page.notice?.message ?? null}
          tone={page.notice?.tone}
          onDismiss={page.dismissNotice}
        />
      </div>
    </CentralFeedbackProvider>
  );
}
