import { type ReactNode, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';
import { useDebounce } from '@/hooks/useDebounce';
import { paths } from '@/routes/paths';

import { cardSearchTexts } from '../../card-search.labels';
import { isSearchable, useCardSearch } from '../../card-search.queries';
import type { CardSearchResult as CardSearchResultData } from '../../card-search.types';
import { CardSearchResult } from '../CardSearchResult/CardSearchResult';
import styles from './AddCardModal.module.css';

const SEARCH_DELAY_MS = 300;

export interface AddCardModalProps {
  open: boolean;
  onClose: () => void;
  albumId?: string;
  renderAction?: (card: CardSearchResultData) => ReactNode;
}

type CardSearch = ReturnType<typeof useCardSearch>;

function CardRequestHint() {
  return (
    <p className={styles.hint}>
      Não encontrou a carta?{' '}
      <Link className={styles.hintLink} to={paths.cardRequest}>
        Solicitar cadastro da carta →
      </Link>
    </p>
  );
}

interface SearchResultsProps extends Pick<AddCardModalProps, 'renderAction'> {
  search: CardSearch;
}

function SearchResults({ search, renderAction }: SearchResultsProps) {
  if (search.isError) return <ErrorState message={cardSearchTexts.error} />;
  if (search.isPending) return <LoadingState message={cardSearchTexts.loading} />;
  if (search.data.length === 0) {
    return (
      <EmptyState className={styles.empty} title={cardSearchTexts.empty}>
        <CardRequestHint />
      </EmptyState>
    );
  }
  return (
    <ul className={styles.results} aria-label="Cartas encontradas">
      {search.data.map((card) => (
        <CardSearchResult key={card.id} card={card} action={renderAction?.(card)} />
      ))}
    </ul>
  );
}

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <label className={styles.field}>
      <Icon name="search" size={16} />
      <input
        type="search"
        className={styles.input}
        aria-label="Buscar carta pelo nome ou pelo número"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function CloseButton({ onClose }: Pick<AddCardModalProps, 'onClose'>) {
  return (
    <Button variant="secondary" onClick={onClose}>
      {cardSearchTexts.close}
    </Button>
  );
}

export function AddCardModal({ open, onClose, albumId, renderAction }: AddCardModalProps) {
  const [term, setTerm] = useState('');
  const debounced = useDebounce(term, SEARCH_DELAY_MS);
  const search = useCardSearch(debounced, albumId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={cardSearchTexts.title}
      subtitle={cardSearchTexts.guidance}
      variant="search"
      footer={<CloseButton onClose={onClose} />}
    >
      <div className={styles.content}>
        <SearchField value={term} onChange={setTerm} />
        {isSearchable(debounced) && <SearchResults search={search} renderAction={renderAction} />}
        <CardRequestHint />
      </div>
    </Modal>
  );
}
