import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { notificationsTexts } from '../../notifications.labels';
import { ClearNotificationsButton } from '../ClearNotificationsButton/ClearNotificationsButton';
import { MarkAllAsReadButton } from '../MarkAllAsReadButton/MarkAllAsReadButton';
import styles from './NotificationsHeader.module.css';

interface HeaderCounts {
  unread?: number;
  saved?: number;
}

interface NotificationsHeaderProps extends HeaderCounts {
  /** Total da central: com ele, o topo ganha "Limpar notificações" (só na central, CCD054). */
  total?: number;
  clearable?: boolean;
}

function HeaderChips({ unread, saved }: HeaderCounts) {
  return (
    <ul className={styles.chips} aria-label="Resumo">
      {unread !== undefined && (
        <li className={styles.unreadChip}>
          <span className={styles.dot} aria-hidden="true" />
          {notificationsTexts.unread(unread)}
        </li>
      )}
      <li className={styles.chip}>
        <Icon name="bookmark" size={14} />
        {notificationsTexts.saved(saved)}
      </li>
    </ul>
  );
}

function HeaderActions({ unread, total, clearable }: Omit<NotificationsHeaderProps, 'saved'>) {
  return (
    <div className={styles.actions}>
      <MarkAllAsReadButton className={styles.action} unread={unread} />
      {clearable && <ClearNotificationsButton className={styles.action} total={total} />}
      <Link to={paths.settings} className={styles.action}>
        <Icon name="tune" size={20} />
        {notificationsTexts.configureAlerts}
      </Link>
    </div>
  );
}

export function NotificationsHeader({ saved, ...actions }: NotificationsHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Icon name="terminal" size={16} />
          {notificationsTexts.eyebrow}
        </p>
        <h1 className={styles.title}>{notificationsTexts.title}</h1>
        <p className={styles.description}>{notificationsTexts.description}</p>
        <HeaderChips unread={actions.unread} saved={saved} />
      </div>
      <HeaderActions {...actions} />
    </header>
  );
}
