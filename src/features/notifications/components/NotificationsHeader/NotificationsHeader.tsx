import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { notificationsTexts as t } from '../../notifications.labels';
import { MarkAllAsReadButton } from '../MarkAllAsReadButton/MarkAllAsReadButton';
import styles from './NotificationsHeader.module.css';

interface HeaderCounts {
  unread?: number;
  saved?: number;
}

function HeaderChips({ unread, saved }: HeaderCounts) {
  return (
    <ul className={styles.chips} aria-label="Resumo">
      {unread !== undefined && (
        <li className={styles.unreadChip}>
          <span className={styles.dot} aria-hidden="true" />
          {t.unread(unread)}
        </li>
      )}
      <li className={styles.chip}>
        <Icon name="bookmark" size={14} />
        {t.saved(saved)}
      </li>
    </ul>
  );
}

function HeaderActions({ unread }: Pick<HeaderCounts, 'unread'>) {
  return (
    <div className={styles.actions}>
      <MarkAllAsReadButton className={styles.action} unread={unread} />
      <Link to={paths.settings} className={styles.action}>
        <Icon name="tune" size={20} />
        {t.configureAlerts}
      </Link>
    </div>
  );
}

export function NotificationsHeader({ unread, saved }: HeaderCounts) {
  return (
    <header className={styles.header}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Icon name="terminal" size={16} />
          {t.eyebrow}
        </p>
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.description}>{t.description}</p>
        <HeaderChips unread={unread} saved={saved} />
      </div>
      <HeaderActions unread={unread} />
    </header>
  );
}
