import { type KeyboardEvent, useDeferredValue, useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';

import { exploreLabels } from '../../explore.labels';
import { useSellerSearch } from '../../explore.queries';
import { MIN_SEARCH_LENGTH } from '../../explore.search-params';
import type { PublicSeller } from '../../explore.types';
import styles from './SellerFilter.module.css';

export interface ChosenSeller {
  sellerId: string;
  sellerName: string;
}

interface SellerFilterProps {
  sellerName?: string;
  onSelect: (seller: ChosenSeller) => void;
}

const initialsOf = (username: string) => username.slice(0, 2).toUpperCase();

const locationOf = ({ location }: PublicSeller) =>
  location ? `${location.city} - ${location.state}` : null;

function SellerAvatar({ username, avatarUrl }: PublicSeller) {
  return (
    <span className={styles.avatar} aria-hidden="true">
      {avatarUrl ? <img src={avatarUrl} alt="" className={styles.photo} /> : initialsOf(username)}
    </span>
  );
}

function SellerOption({ seller, onSelect }: { seller: PublicSeller; onSelect: () => void }) {
  const { username } = seller;
  return (
    <li>
      <button type="button" className={styles.option} onClick={onSelect}>
        <SellerAvatar {...seller} />
        <span className={styles.text}>
          <span className={styles.name}>{username}</span>
          <span className={styles.summary}>
            {exploreLabels.sellerSummary(locationOf(seller), seller.activeListingsCount)}
          </span>
        </span>
      </button>
    </li>
  );
}

function SellerResults({ term, onSelect }: { term: string; onSelect: (s: ChosenSeller) => void }) {
  const query = useSellerSearch(term);
  if (term.trim().length < MIN_SEARCH_LENGTH) return null;
  if (query.isError) return <ErrorState className={styles.error} />;
  if (!query.data) return null;
  if (query.data.data.length === 0) {
    return <p className={styles.empty}>{exploreLabels.noSellers}</p>;
  }
  return (
    <ul className={styles.list}>
      {query.data.data.map((seller) => (
        <SellerOption
          key={seller.id}
          seller={seller}
          onSelect={() => onSelect({ sellerId: seller.id, sellerName: seller.username })}
        />
      ))}
    </ul>
  );
}

function SellerPanel({ onSelect }: { onSelect: (seller: ChosenSeller) => void }) {
  const [term, setTerm] = useState('');
  const deferredTerm = useDeferredValue(term);
  return (
    <div className={styles.panel}>
      <label className={styles.search}>
        <Icon name="search" size={12} />
        <input
          className={styles.input}
          aria-label={exploreLabels.sellerSearch}
          value={term}
          autoFocus
          onChange={(event) => setTerm(event.target.value)}
        />
      </label>
      <SellerResults term={deferredTerm} onSelect={onSelect} />
    </div>
  );
}

export function SellerFilter({ sellerName, onSelect }: SellerFilterProps) {
  const [open, setOpen] = useState(false);
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false);
  };
  const select = (seller: ChosenSeller) => {
    setOpen(false);
    onSelect(seller);
  };

  return (
    <div className={styles.wrapper} onKeyDown={closeOnEscape}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.label}>{exploreLabels.seller}</span>
        <span className={styles.value}>{sellerName ?? exploreLabels.allSellers}</span>
      </button>
      {open && <SellerPanel onSelect={select} />}
    </div>
  );
}
