import type { ReactNode } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import { numberRangeOf } from '../../album-detail.format';
import { albumDetailTexts as texts, cardStatusTabs } from '../../album-detail.labels';
import type { AlbumCardCounts, CardsLayout, CardStatusTab } from '../../album-detail.types';
import styles from './AlbumCardsToolbar.module.css';

interface AlbumCardsToolbarProps {
  counts: AlbumCardCounts;
  totalCards: number;
  tab: CardStatusTab;
  onTabChange: (tab: CardStatusTab) => void;
  layout: CardsLayout;
  onLayoutChange: (layout: CardsLayout) => void;
  selectionFilter: ReactNode;
}

const selectFilters = [texts.languagesFilter, texts.raritiesFilter];

function TextFilters({ range }: { range: string }) {
  return (
    <>
      <label className={cn(styles.field, styles.search)}>
        <Icon name="search" size={16} />
        <input
          type="search"
          disabled
          placeholder={texts.searchPlaceholder}
          aria-label={texts.searchPlaceholder}
        />
      </label>
      <label className={styles.field}>
        <span aria-hidden="true">#</span>
        <input
          disabled
          placeholder={texts.numberFilter(range)}
          aria-label={texts.numberFilter(range)}
        />
      </label>
    </>
  );
}

/** Busca e filtros aparecem como no frame, sem ação, até a CCD024, a CCD025, a CCD028 e a CCD029 (L12, L16). */
function PendingFilters({ range, selectionFilter }: { range: string; selectionFilter: ReactNode }) {
  return (
    <div className={styles.filters}>
      <TextFilters range={range} />
      {selectionFilter}
      {selectFilters.map((filter) => (
        <span key={filter} className={styles.selectField}>
          <select className={styles.select} disabled aria-label={filter}>
            <option>{filter}</option>
          </select>
          <Icon name="expandMore" size={16} />
        </span>
      ))}
    </div>
  );
}

function StatusTabs({
  counts,
  tab,
  onTabChange,
}: Pick<AlbumCardsToolbarProps, 'counts' | 'tab' | 'onTabChange'>) {
  return (
    <div className={styles.tabs} role="group" aria-label={texts.tabsLabel}>
      {cardStatusTabs.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === tab}
          className={cn(styles.tab, styles[item.id], item.id === tab && styles.active)}
          onClick={() => onTabChange(item.id)}
        >
          {item.label} <span className={styles.count}>{counts[item.count]}</span>
        </button>
      ))}
    </div>
  );
}

const layoutButtons: { id: CardsLayout; icon: IconName; label: string }[] = [
  { id: 'grid', icon: 'gridView', label: texts.gridView },
  { id: 'list', icon: 'viewList', label: texts.listView },
];

function LayoutToggle({
  layout,
  onLayoutChange,
}: Pick<AlbumCardsToolbarProps, 'layout' | 'onLayoutChange'>) {
  return (
    <div className={styles.layout}>
      {layoutButtons.map((button) => (
        <button
          key={button.id}
          type="button"
          aria-label={button.label}
          aria-pressed={button.id === layout}
          className={cn(styles.layoutButton, button.id === layout && styles.layoutActive)}
          onClick={() => onLayoutChange(button.id)}
        >
          <Icon name={button.icon} size={18} />
        </button>
      ))}
    </div>
  );
}

export function AlbumCardsToolbar(props: AlbumCardsToolbarProps) {
  const range = numberRangeOf(props.totalCards);
  return (
    <section className={styles.toolbar} aria-label={texts.tabsLabel}>
      <PendingFilters range={range} selectionFilter={props.selectionFilter} />
      <div className={styles.row}>
        <StatusTabs counts={props.counts} tab={props.tab} onTabChange={props.onTabChange} />
        <div className={styles.view}>
          <p className={styles.sort}>
            <Icon name="sort" size={16} />
            {texts.sortLabel} <strong>{texts.sortValue(range)}</strong>
          </p>
          <LayoutToggle layout={props.layout} onLayoutChange={props.onLayoutChange} />
        </div>
      </div>
    </section>
  );
}
