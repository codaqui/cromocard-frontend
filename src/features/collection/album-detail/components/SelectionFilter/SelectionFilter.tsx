import { useState } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { useMenuKeyboard } from '@/hooks/useMenuKeyboard';
import { cn } from '@/utils/cn';

import { albumFilterTexts as texts } from '../../album-filter/album-filter.labels';
import { useCollectionCategories } from '../../album-filter/album-filter.queries';
import type { AlbumCategoryOption } from '../../album-filter/album-filter.types';
import styles from './SelectionFilter.module.css';

interface SelectionFilterProps {
  albumId: string;
  selectedId?: string;
  onSelect: (categoryId?: string) => void;
}

interface SelectionMenuProps {
  options: AlbumCategoryOption[];
  selectedId?: string;
  onPick: (categoryId?: string) => void;
}

interface MenuOptionProps {
  label: string;
  count?: string;
  isCurrent: boolean;
  className?: string;
  onClick: () => void;
}

function MenuOption({ label, count, isCurrent, className, onClick }: MenuOptionProps) {
  return (
    <button
      type="button"
      role="menuitem"
      aria-current={isCurrent || undefined}
      className={cn(styles.option, className, isCurrent && styles.current)}
      onClick={onClick}
    >
      <span className={styles.name}>{label}</span>
      {count && <span className={styles.count}>{count}</span>}
    </button>
  );
}

function SelectionOptions({ options, selectedId, onPick }: SelectionMenuProps) {
  return options.map((option) => (
    <MenuOption
      key={option.id}
      label={option.name}
      count={texts.ownedCount(option.ownedCount)}
      isCurrent={option.id === selectedId}
      onClick={() => onPick(option.id)}
    />
  ));
}

function SelectionMenu({ options, selectedId, onPick }: SelectionMenuProps) {
  const [menu, setMenu] = useState<HTMLDivElement | null>(null);
  const onKeyDown = useMenuKeyboard({ current: menu });
  return (
    <div
      ref={setMenu}
      className={styles.menu}
      role="menu"
      aria-label={texts.filterLabel}
      onKeyDown={onKeyDown}
    >
      <MenuOption
        label={texts.allSelections}
        isCurrent={!selectedId}
        className={styles.all}
        onClick={() => onPick(undefined)}
      />
      <p className={styles.group} aria-hidden="true">
        {texts.selectionsGroup}
      </p>
      <SelectionOptions options={options} selectedId={selectedId} onPick={onPick} />
    </div>
  );
}

function useSelectionMenu(onSelect: SelectionFilterProps['onSelect']) {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useDismiss(isOpen, close);
  const pick = (categoryId?: string) => {
    onSelect(categoryId);
    close();
  };
  return { isOpen, toggle: () => setOpen(!isOpen), ref, pick };
}

export function SelectionFilter({ albumId, selectedId, onSelect }: SelectionFilterProps) {
  const { isOpen, toggle, ref, pick } = useSelectionMenu(onSelect);
  const { data: options = [] } = useCollectionCategories(albumId);
  const value = options.find(({ id }) => id === selectedId)?.name ?? texts.allSelections;
  return (
    <div ref={ref} className={styles.filter}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${texts.filterLabel}: ${value}`}
        onClick={toggle}
      >
        <span className={styles.value}>{value}</span>
        <Icon name="expandMore" size={16} />
      </button>
      {isOpen && <SelectionMenu options={options} selectedId={selectedId} onPick={pick} />}
    </div>
  );
}
