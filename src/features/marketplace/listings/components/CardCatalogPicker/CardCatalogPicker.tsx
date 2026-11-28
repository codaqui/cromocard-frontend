import { type ChangeEvent, type KeyboardEvent, useId, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/utils/cn';

import { cardOptionLabel, catalogHelpOf } from '../../listings.labels';
import { MIN_CARD_SEARCH_LENGTH, useCardSearch } from '../../listings.queries';
import type { CardOption } from '../../listings.types';
import styles from './CardCatalogPicker.module.css';

const SEARCH_DELAY_MS = 300;

interface CardCatalogPickerProps {
  value: CardOption | null;
  onChange: (card: CardOption | null) => void;
  error?: string;
}

const nextIndex = (key: string, active: number, total: number) =>
  key === 'ArrowDown' ? Math.min(active + 1, total - 1) : Math.max(active - 1, 0);

function usePickerQuery() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const reset = () => {
    setQuery('');
    setActive(-1);
  };
  return { query, setQuery, active, setActive, reset };
}

function useCardPicker({ value, onChange }: CardCatalogPickerProps) {
  const { query, setQuery, active, setActive, reset } = usePickerQuery();
  const search = useCardSearch(useDebounce(query, SEARCH_DELAY_MS));
  const typing = !value && query.trim().length >= MIN_CARD_SEARCH_LENGTH;
  const cards = typing ? (search.data?.data ?? []) : [];

  const choose = (card: CardOption) => {
    onChange(card);
    reset();
  };

  return {
    search,
    typing,
    cards,
    active,
    choose,
    text: value ? cardOptionLabel(value) : query,
    type: (event: ChangeEvent<HTMLInputElement>) => {
      if (value) onChange(null);
      setQuery(event.target.value);
    },
    keyDown: (event: KeyboardEvent<HTMLInputElement>) =>
      handleKey(event, { cards, active, setActive, choose, close: reset }),
  };
}

interface KeyContext {
  cards: CardOption[];
  active: number;
  setActive: (index: number) => void;
  choose: (card: CardOption) => void;
  close: () => void;
}

function handleKey(event: KeyboardEvent<HTMLInputElement>, keys: KeyContext) {
  if (event.key === 'Escape') return keys.close();
  if (keys.cards.length === 0) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    return keys.setActive(nextIndex(event.key, keys.active, keys.cards.length));
  }
  const card = keys.cards[keys.active];
  if (event.key === 'Enter' && card) {
    event.preventDefault();
    keys.choose(card);
  }
}

type CardPicker = ReturnType<typeof useCardPicker>;

function SearchStatus({ search }: Pick<CardPicker, 'search'>) {
  if (search.isError) return <p className={styles.status}>Não foi possível buscar as cartas.</p>;
  if (search.isPending) return <p className={styles.status}>Buscando cartas…</p>;
  if (search.data.data.length === 0) {
    return <p className={styles.status}>Nenhuma carta encontrada no catálogo.</p>;
  }
  return null;
}

const optionIdOf = (listId: string, index: number) => `${listId}-${index}`;

function CardOptions({ picker, listId }: { picker: CardPicker; listId: string }) {
  return (
    <div className={styles.results}>
      <SearchStatus search={picker.search} />
      {picker.cards.length > 0 && (
        <ul id={listId} role="listbox" aria-label="Cartas do catálogo" className={styles.list}>
          {picker.cards.map((card, index) => (
            <li
              key={card.id}
              id={optionIdOf(listId, index)}
              role="option"
              aria-selected={index === picker.active}
              className={cn(styles.option, index === picker.active && styles.active)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => picker.choose(card)}
            >
              {cardOptionLabel(card)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PickerHelp({ value, error }: Pick<CardCatalogPickerProps, 'value' | 'error'>) {
  if (error) {
    return (
      <span className={styles.error} role="alert">
        {error}
      </span>
    );
  }
  if (!value) return null;
  return <span className={styles.help}>{catalogHelpOf(value)}</span>;
}

interface PickerInputProps {
  ids: { input: string; list: string };
  picker: CardPicker;
  field: CardCatalogPickerProps;
}

function comboboxStateOf(picker: CardPicker, listId: string) {
  const expanded = picker.cards.length > 0;
  return {
    'aria-expanded': expanded,
    'aria-controls': expanded ? listId : undefined,
    'aria-activedescendant': picker.active >= 0 ? optionIdOf(listId, picker.active) : undefined,
  };
}

function PickerInput({ ids, picker, field }: PickerInputProps) {
  return (
    <div className={cn(styles.control, field.error && styles.invalid)}>
      <Icon name="search" size={20} />
      <input
        id={ids.input}
        role="combobox"
        {...comboboxStateOf(picker, ids.list)}
        aria-invalid={Boolean(field.error)}
        className={styles.input}
        placeholder="Busque a carta pelo nome"
        autoComplete="off"
        value={picker.text}
        onChange={picker.type}
        onKeyDown={picker.keyDown}
      />
      {field.value && (
        <span className={styles.check} aria-label="Carta identificada no catálogo">
          <Icon name="verifiedUser" size={20} />
        </span>
      )}
    </div>
  );
}

export function CardCatalogPicker(props: CardCatalogPickerProps) {
  const ids = { input: useId(), list: useId() };
  const picker = useCardPicker(props);

  return (
    <div className={styles.field}>
      <label htmlFor={ids.input} className={styles.label}>
        Carta do catálogo
      </label>
      <PickerInput ids={ids} picker={picker} field={props} />
      {picker.typing && <CardOptions picker={picker} listId={ids.list} />}
      <PickerHelp value={props.value} error={props.error} />
    </div>
  );
}
