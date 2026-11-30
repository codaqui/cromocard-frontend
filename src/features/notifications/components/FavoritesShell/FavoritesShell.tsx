import type { ReactNode } from 'react';

import { Toast } from '@/components/Toast/Toast';

import { CentralFeedbackProvider } from '../CentralFeedback/CentralFeedback';
import { NotificationsHeader } from '../NotificationsHeader/NotificationsHeader';
import { NotificationTabs } from '../NotificationTabs/NotificationTabs';
import { useNotifications } from '../../notifications.queries';
import { useFavoritesSummary } from '../../favorites/favorites.queries';
import type { FavoriteTarget } from '../../favorites/favorites.types';
import type { FavoritesTab } from '../../favorites/hooks/useFavoritesTab';
import { FavoritesToolbar } from '../../favorites/components/FavoritesToolbar/FavoritesToolbar';
import styles from './FavoritesShell.module.css';

interface FavoritesShellProps {
  active: FavoriteTarget;
  tab: FavoritesTab;
  children: ReactNode;
}

export function FavoritesShell({ active, tab, children }: FavoritesShellProps) {
  const summary = useFavoritesSummary().data;
  const unread = useNotifications('ALL', 1).data?.pages[0]?.meta.counts.UNREAD;
  return (
    <CentralFeedbackProvider>
      <div className={styles.page}>
        <NotificationsHeader unread={unread} saved={summary?.total} />
        <NotificationTabs active="favorites" unread={unread} saved={summary?.total} />
        <section className={styles.panel} aria-label="Meus Favoritos">
          <FavoritesToolbar
            active={active}
            summary={summary}
            search={tab.search}
            onSearch={tab.setSearch}
          />
          {children}
        </section>
        <FavoritesNotice tab={tab} />
      </div>
    </CentralFeedbackProvider>
  );
}

/** O aviso das abas fica embaixo, no centro da área de conteúdo, como o "Desfazer" do frame 675-10770. */
function FavoritesNotice({ tab }: { tab: FavoritesTab }) {
  return (
    <Toast
      message={tab.notice?.message ?? null}
      tone={tab.notice?.tone}
      action={tab.notice?.action}
      placement="bottomCenter"
      onDismiss={tab.dismissNotice}
    />
  );
}
