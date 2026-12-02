import { type FormEvent, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';

import { exploreLabels } from '../../explore.labels';
import { MIN_SEARCH_LENGTH } from '../../explore.search-params';
import styles from './SearchFilter.module.css';

interface SearchFilterProps {
  value?: string;
  onSearch: (term: string | undefined) => void;
}

const termOf = (text: string) => {
  const term = text.trim();
  return term.length >= MIN_SEARCH_LENGTH ? term : undefined;
};

export function SearchFilter({ value = '', onSearch }: SearchFilterProps) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);
  if (applied !== value) {
    setApplied(value);
    setText(value);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(termOf(text));
  };

  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <Icon name="search" size={16} />
      <input
        type="search"
        className={styles.input}
        aria-label={exploreLabels.search}
        placeholder={exploreLabels.search}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
}
