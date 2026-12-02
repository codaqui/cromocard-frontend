import { type Ref, type RefObject, useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { useMenuKeyboard } from '@/hooks/useMenuKeyboard';
import { albumActionPathFor, paths } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { albumsLabels } from '../../collection.labels';
import { RemoveAlbumDialog } from '../RemoveAlbumDialog/RemoveAlbumDialog';
import styles from './AlbumOptionsMenu.module.css';

interface AlbumOptionsMenuProps {
  albumId: string;
  title: string;
}

interface OptionsListProps {
  id: string;
  albumId: string;
  onRemove: () => void;
}

function OptionsList({ id, albumId, onRemove }: OptionsListProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef);

  return (
    <div ref={menuRef} id={id} role="menu" className={styles.menu} onKeyDown={onKeyDown}>
      <Link
        role="menuitem"
        to={albumActionPathFor(paths.albumReset, albumId)}
        className={cn(styles.item, styles.reset)}
      >
        {albumsLabels.reset}
      </Link>
      <button
        type="button"
        role="menuitem"
        className={cn(styles.item, styles.remove)}
        onClick={onRemove}
      >
        {albumsLabels.remove}
      </button>
    </div>
  );
}

function useMenuState() {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  return { isOpen, close, toggle: () => setIsOpen((open) => !open) };
}

function useRemoval(triggerRef: RefObject<HTMLButtonElement | null>, closeMenu: () => void) {
  const [isRemoving, setIsRemoving] = useState(false);
  return {
    isRemoving,
    start: () => {
      triggerRef.current?.focus();
      closeMenu();
      setIsRemoving(true);
    },
    cancel: () => setIsRemoving(false),
  };
}

interface MenuTriggerProps {
  ref: Ref<HTMLButtonElement>;
  title: string;
  menuId: string;
  isOpen: boolean;
  onClick: () => void;
}

function MenuTrigger({ ref, title, menuId, isOpen, onClick }: MenuTriggerProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.trigger}
      aria-label={albumsLabels.options(title)}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={menuId}
      onClick={onClick}
    >
      <Icon name="moreVert" />
    </button>
  );
}

export function AlbumOptionsMenu({ albumId, title }: AlbumOptionsMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menu = useMenuState();
  const dismissRef = useDismiss(menu.isOpen, menu.close);
  const removal = useRemoval(triggerRef, menu.close);
  const menuId = useId();

  return (
    <div ref={dismissRef} className={styles.root}>
      <MenuTrigger
        ref={triggerRef}
        title={title}
        menuId={menuId}
        isOpen={menu.isOpen}
        onClick={menu.toggle}
      />
      {menu.isOpen && <OptionsList id={menuId} albumId={albumId} onRemove={removal.start} />}
      <RemoveAlbumDialog
        album={removal.isRemoving ? { albumId, title } : null}
        onClose={removal.cancel}
      />
    </div>
  );
}
