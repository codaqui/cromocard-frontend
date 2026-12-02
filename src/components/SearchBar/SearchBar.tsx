import { type FormEvent, useId, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';

import styles from './SearchBar.module.css';

interface SearchBarProps {
  label: string;
  minLength?: number;
  onSearch: (term: string) => void;
}

const DEFAULT_MIN_LENGTH = 2;
const MAX_LENGTH = 100;

function useSearchTerm(minLength: number, onSearch: (term: string) => void) {
  const [text, setText] = useState('');
  const [tooShort, setTooShort] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = text.trim();
    setTooShort(term.length < minLength);
    if (term.length >= minLength) onSearch(term);
  };
  return { text, setText, tooShort, submit };
}

export function SearchBar({ label, minLength = DEFAULT_MIN_LENGTH, onSearch }: SearchBarProps) {
  const hintId = useId();
  const { text, setText, tooShort, submit } = useSearchTerm(minLength, onSearch);

  return (
    <form role="search" className={styles.form} onSubmit={submit}>
      <Icon name="search" size={20} />
      <input
        type="search"
        className={styles.input}
        aria-label={label}
        aria-describedby={tooShort ? hintId : undefined}
        aria-invalid={tooShort}
        placeholder={label}
        maxLength={MAX_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {tooShort && (
        <span id={hintId} role="alert" className={styles.hint}>
          Digite pelo menos {minLength} caracteres
        </span>
      )}
    </form>
  );
}
