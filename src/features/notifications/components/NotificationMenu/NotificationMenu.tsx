import { useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { useDismiss } from '@/hooks/useDismiss';
import { useMenuKeyboard } from '@/hooks/useMenuKeyboard';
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

function MenuItems({ isRead, onMarkAsRead, onRemove, close }: Omit<MenuListProps, 'id'>) {
  const closeThen = (action: () => void) => () => {
    close();
    action();
  };
  return (
    <>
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
    </>
  );
}

function MenuList({ id, ...items }: MenuListProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef);
  return (
    <div ref={menuRef} id={id} role="menu" className={styles.menu} onKeyDown={onKeyDown}>
      <MenuItems {...items} />
    </div>
  );
}

function useMenuState() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  const closeAndFocus = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);
  const ref = useDismiss(isOpen, close);
  return { isOpen, setIsOpen, triggerRef, closeAndFocus, ref, menuId: useId() };
}

export function NotificationMenu({ isRead, ...actions }: NotificationMenuProps) {
  const { isOpen, setIsOpen, triggerRef, closeAndFocus, ref, menuId } = useMenuState();

  return (
    <div ref={ref} className={styles.wrapper}>
      <button
        ref={triggerRef}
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
      {isOpen && <MenuList id={menuId} isRead={isRead} {...actions} close={closeAndFocus} />}
    </div>
  );
}
