import type { ChangeEvent, ReactNode } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import { numberRangeOf } from '../../album-detail.format';
import { albumDetailTexts as texts, cardStatusTabs } from '../../album-detail.labels';
import type {
  AlbumCardCounts,
  CardElementKey,
  CardElements,
  CardsLayout,
  CardStatusTab,
} from '../../album-detail.types';
import type { CardElementOptions, ElementOption } from '../../card-elements/card-elements.types';
import styles from './AlbumCardsToolbar.module.css';

/** A API recusa busca ou Nº com mais de 60 caracteres (CCD037 R3). */
const ELEMENT_TEXT_MAX_LENGTH = 60;

interface AlbumCardsToolbarProps {
  counts: AlbumCardCounts;
  totalCards: number;
  tab: CardStatusTab;
  onTabChange: (tab: CardStatusTab) => void;
  layout: CardsLayout;
  onLayoutChange: (layout: CardsLayout) => void;
  selectionFilter: ReactNode;
  elements: ElementsControls;
}

interface ElementsControls {
  values: CardElements;
  onChange: (key: CardElementKey, value: string) => void;
  options: CardElementOptions;
}

interface TextFiltersProps {
  range: string;
  elements: ElementsControls;
}

/** Props comuns da busca e do Nº: valor, limite da API e aviso de cada mudança. */
function elementTextProps(
  { values, onChange }: ElementsControls,
  key: 'q' | 'number',
  label: string,
) {
  return {
    value: values[key] ?? '',
    maxLength: ELEMENT_TEXT_MAX_LENGTH,
    onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(key, event.target.value),
    placeholder: label,
    'aria-label': label,
  };
}

function TextFilters({ range, elements }: TextFiltersProps) {
  return (
    <>
      <label className={cn(styles.field, styles.search)}>
        <Icon name="search" size={16} />
        <input type="search" {...elementTextProps(elements, 'q', texts.searchPlaceholder)} />
      </label>
      <label className={styles.field}>
        <span aria-hidden="true">#</span>
        <input {...elementTextProps(elements, 'number', texts.numberFilter(range))} />
      </label>
    </>
  );
}

interface OptionFilterProps {
  label: string;
  value?: string;
  options: ElementOption[];
  onChange: (value: string) => void;
}

function OptionFilter({ label, value, options, onChange }: OptionFilterProps) {
  return (
    <span className={styles.selectField}>
      <select
        className={styles.select}
        aria-label={label}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      <Icon name="expandMore" size={16} />
    </span>
  );
}

interface ElementFiltersProps extends TextFiltersProps {
  selectionFilter: ReactNode;
}

function ElementFilters({ range, selectionFilter, elements }: ElementFiltersProps) {
  const { values, onChange, options } = elements;
  return (
    <div className={styles.filters}>
      <TextFilters range={range} elements={elements} />
      {selectionFilter}
      <OptionFilter
        label={texts.languagesFilter}
        value={values.languageId}
        options={options.languages}
        onChange={(value) => onChange('languageId', value)}
      />
      <OptionFilter
        label={texts.raritiesFilter}
        value={values.rarityId}
        options={options.rarities}
        onChange={(value) => onChange('rarityId', value)}
      />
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
      <ElementFilters
        range={range}
        selectionFilter={props.selectionFilter}
        elements={props.elements}
      />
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
