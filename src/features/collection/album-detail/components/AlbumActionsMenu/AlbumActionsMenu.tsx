import { type Ref, type RefObject, useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { Toast } from '@/components/Toast/Toast';
import { useDismiss } from '@/hooks/useDismiss';
import { useMenuKeyboard } from '@/hooks/useMenuKeyboard';
import { albumRemovePathFor } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { albumActionsTexts as texts, albumDetailTexts } from '../../album-detail.labels';
import type { CollectionAlbum } from '../../album-detail.types';
import { ResetProgressDialog } from '../ResetProgressDialog/ResetProgressDialog';
import styles from './AlbumActionsMenu.module.css';

interface AlbumActionsMenuProps {
  album: CollectionAlbum;
  triggerClassName?: string;
}

interface ActionsListProps {
  id: string;
  album: CollectionAlbum;
  onReset: () => void;
}

/** "Resetar progresso" fica desabilitado sem carta possuída (L1); "Remover" é da CCD011 (L5). */
function ActionsList({ id, album, onReset }: ActionsListProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef);
  const canReset = album.counts.owned > 0;
  return (
    <div ref={menuRef} id={id} role="menu" className={styles.menu} onKeyDown={onKeyDown}>
      <button
        type="button"
        role="menuitem"
        className={cn(styles.item, styles.reset)}
        aria-disabled={!canReset}
        onClick={canReset ? onReset : undefined}
      >
        {texts.reset}
      </button>
      <Link
        role="menuitem"
        to={albumRemovePathFor(album.albumId)}
        className={cn(styles.item, styles.remove)}
      >
        {texts.remove}
      </Link>
    </div>
  );
}

function useMenuState() {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  return { isOpen, close, toggle: () => setIsOpen((open) => !open) };
}

function useResetConfirmation(triggerRef: RefObject<HTMLButtonElement | null>, close: () => void) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  return {
    isConfirming,
    notice,
    open: () => {
      triggerRef.current?.focus();
      close();
      setIsConfirming(true);
    },
    cancel: () => setIsConfirming(false),
    done: () => {
      setIsConfirming(false);
      setNotice(texts.resetDone);
    },
    dismissNotice: () => setNotice(null),
  };
}

interface MenuTriggerProps {
  ref: Ref<HTMLButtonElement>;
  menuId: string;
  isOpen: boolean;
  className?: string;
  onClick: () => void;
}

function MenuTrigger({ ref, menuId, isOpen, className, onClick }: MenuTriggerProps) {
  return (
    <Button
      ref={ref}
      variant="secondary"
      className={className}
      aria-label={albumDetailTexts.moreActions}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={menuId}
      onClick={onClick}
    >
      <Icon name="moreHoriz" size={18} />
    </Button>
  );
}

/** O "⋯" do cabeçalho do detalhe: o menu do frame 1160-26090, a confirmação do reset e o aviso de sucesso (R2, R7). */
export function AlbumActionsMenu({ album, triggerClassName }: AlbumActionsMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menu = useMenuState();
  const dismissRef = useDismiss(menu.isOpen, menu.close);
  const confirmation = useResetConfirmation(triggerRef, menu.close);
  const menuId = useId();
  return (
    <div ref={dismissRef} className={styles.root}>
      <MenuTrigger
        ref={triggerRef}
        menuId={menuId}
        isOpen={menu.isOpen}
        className={triggerClassName}
        onClick={menu.toggle}
      />
      {menu.isOpen && <ActionsList id={menuId} album={album} onReset={confirmation.open} />}
      <ResetProgressDialog
        album={confirmation.isConfirming ? album : null}
        onClose={confirmation.cancel}
        onReset={confirmation.done}
      />
      <Toast message={confirmation.notice} tone="success" onDismiss={confirmation.dismissNotice} />
    </div>
  );
}
