import { useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Toast } from '@/components/Toast/Toast';

import { AllCaughtUp } from '../../components/AllCaughtUp/AllCaughtUp';
import { NotificationFilters } from '../../components/NotificationFilters/NotificationFilters';
import { LoadMore, NotificationList } from '../../components/NotificationList/NotificationList';
import { NotificationsHeader } from '../../components/NotificationsHeader/NotificationsHeader';
import { NotificationTabs } from '../../components/NotificationTabs/NotificationTabs';
import { useFavoritesSummary } from '../../favorites/favorites.queries';
import { useRemoveWithFeedback } from '../../hooks/useCentralActions';
import { useOpenNotification } from '../../hooks/useOpenNotification';
import { notificationsTexts } from '../../notifications.labels';
import { useNotifications } from '../../notifications.queries';
import type { NotificationFilter } from '../../notifications.types';
import styles from './NotificationsPage.module.css';

type NotificationsQuery = ReturnType<typeof useNotifications>;

function RemovedToast({ removal }: { removal: ReturnType<typeof useRemoveWithFeedback> }) {
  return (
    <Toast
      message={removal.feedback?.message ?? null}
      tone={removal.feedback?.tone}
      placement="top"
      onDismiss={removal.dismiss}
    />
  );
}

function CaughtUpNotice() {
  return (
    <AllCaughtUp
      title={notificationsTexts.allCaughtUp}
      message={notificationsTexts.allCaughtUpHint}
    />
  );
}

function MoreNotifications({ query }: { query: NotificationsQuery }) {
  if (!query.hasNextPage) return null;
  return (
    <LoadMore isLoading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()} />
  );
}

function NotificationsContent({ query }: { query: NotificationsQuery }) {
  const { open, markAsRead } = useOpenNotification();
  const removal = useRemoveWithFeedback();
  if (query.isPending) return <LoadingState message={notificationsTexts.loading} />;
  if (query.isError) return <ErrorState title={notificationsTexts.loadError} message="" />;
  const items = query.data.pages.flatMap((page) => page.data);
  const allRead = query.data.pages[0]?.meta.counts.UNREAD === 0;
  if (items.length === 0)
    return <AllCaughtUp title={notificationsTexts.empty} message={notificationsTexts.emptyHint} />;
  return (
    <>
      {allRead && <CaughtUpNotice />}
      <NotificationList
        items={items}
        onOpen={open}
        onMarkAsRead={markAsRead}
        onRemove={removal.remove}
      />
      <MoreNotifications query={query} />
      <RemovedToast removal={removal} />
    </>
  );
}

export function NotificationsPage() {
  const [filter, setFilter] = useState<NotificationFilter>('ALL');
  const query = useNotifications(filter);
  const counts = query.data?.pages[0]?.meta.counts;
  const saved = useFavoritesSummary().data?.total;
  return (
    <div className={styles.page}>
      <NotificationsHeader unread={counts?.UNREAD} saved={saved} total={counts?.ALL} clearable />
      <NotificationTabs unread={counts?.UNREAD} saved={saved} />
      <NotificationFilters active={filter} counts={counts} onChange={setFilter} />
      <NotificationsContent query={query} />
    </div>
  );
}
