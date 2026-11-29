import { useCallback, useId, useState } from 'react';
import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { useDismiss } from '@/hooks/useDismiss';
import { paths } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { notificationsTexts } from '../../notifications.labels';
import styles from './NotificationMenu.module.css';

interface NotificationMenuProps {
  isRead: boolean;
  onMarkAsRead: () => void;
  onRemove: () => void;
}

interface MenuListProps extends NotificationMenuProps {
  id: string;
  close: () => void;
}

interface MenuButtonProps {
  icon: IconName;
  label: string;
  danger?: boolean;
  onClick: () => void;
}

function MenuButton({ icon, label, danger = false, onClick }: MenuButtonProps) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(styles.item, danger && styles.danger)}
      onClick={onClick}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  );
}

function SettingsLink({ close }: { close: () => void }) {
  return (
    <Link role="menuitem" className={styles.item} to={paths.settings} onClick={close}>
      <Icon name="settings" size={16} />
      {notificationsTexts.configureType}
    </Link>
  );
}

function MenuList({ id, isRead, onMarkAsRead, onRemove, close }: MenuListProps) {
  const closeThen = (action: () => void) => () => {
    close();
    action();
  };
  return (
    <div id={id} role="menu" className={styles.menu}>
      {!isRead && (
        <MenuButton
          icon="check"
          label={notificationsTexts.markAsRead}
          onClick={closeThen(onMarkAsRead)}
        />
      )}
      <SettingsLink close={close} />
      <hr className={styles.separator} />
      <MenuButton
        icon="delete"
        label={notificationsTexts.removeNotification}
        danger
        onClick={closeThen(onRemove)}
      />
    </div>
  );
}

export function NotificationMenu({ isRead, ...actions }: NotificationMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const ref = useDismiss(isOpen, close);
  const menuId = useId();

  return (
    <div ref={ref} className={styles.wrapper}>
      <button
        type="button"
        className={styles.trigger}
        aria-label={notificationsTexts.moreActions}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Icon name="moreVert" size={18} />
      </button>
      {isOpen && <MenuList id={menuId} isRead={isRead} {...actions} close={close} />}
    </div>
  );
}
