import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { paths } from '@/routes/paths';

import { notificationsTexts } from '../../notifications.labels';
import styles from './NotificationTabs.module.css';

type NotificationsTab = 'central' | 'favorites';

interface NotificationTabsProps {
  active?: NotificationsTab;
  unread?: number;
  saved?: number;
}

interface TabLinkProps {
  to: string;
  icon: IconName;
  label: string;
  count?: number;
  isActive: boolean;
}

function TabLink({ to, icon, label, count, isActive }: TabLinkProps) {
  return (
    <Link
      to={to}
      className={isActive ? styles.active : styles.tab}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon name={icon} size={20} />
      {label}
      {count !== undefined && ' '}
      {count !== undefined && <span className={styles.count}>{count}</span>}
    </Link>
  );
}

export function NotificationTabs({ active = 'central', unread, saved }: NotificationTabsProps) {
  return (
    <nav className={styles.tabs} aria-label="Notificações e favoritos">
      <TabLink
        to={paths.notifications}
        icon="notificationsActive"
        label={notificationsTexts.centralTab}
        count={unread}
        isActive={active === 'central'}
      />
      <TabLink
        to={paths.favorites}
        icon="starOutline"
        label={notificationsTexts.favoritesTab}
        count={saved}
        isActive={active === 'favorites'}
      />
    </nav>
  );
}
