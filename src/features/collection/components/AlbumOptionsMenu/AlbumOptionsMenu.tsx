import { useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { useMenuKeyboard } from '@/hooks/useMenuKeyboard';
import { albumActionPathFor, paths } from '@/routes/paths';

import { albumsLabels } from '../../collection.labels';
import styles from './AlbumOptionsMenu.module.css';

interface AlbumOptionsMenuProps {
  albumId: string;
  title: string;
}

const OPTIONS = [
  { label: albumsLabels.reset, icon: 'restartAlt', path: paths.albumReset },
  { label: albumsLabels.remove, icon: 'delete', path: paths.albumRemove },
] as const;

function OptionsList({ id, albumId }: { id: string; albumId: string }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef);

  return (
    <div ref={menuRef} id={id} role="menu" className={styles.menu} onKeyDown={onKeyDown}>
      {OPTIONS.map(({ label, icon, path }) => (
        <Link
          key={label}
          role="menuitem"
          to={albumActionPathFor(path, albumId)}
          className={styles.item}
        >
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </div>
  );
}

export function AlbumOptionsMenu({ albumId, title }: AlbumOptionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const ref = useDismiss(isOpen, close);
  const menuId = useId();

  return (
    <div ref={ref} className={styles.root}>
      <button
        type="button"
        className={styles.trigger}
        aria-label={albumsLabels.options(title)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Icon name="moreVert" />
      </button>
      {isOpen && <OptionsList id={menuId} albumId={albumId} />}
    </div>
  );
}
