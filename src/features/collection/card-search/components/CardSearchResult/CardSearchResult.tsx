import type { ReactNode } from 'react';

import { cardSearchLineOf } from '../../card-search.labels';
import type { CardSearchResult as CardSearchResultData } from '../../card-search.types';
import styles from './CardSearchResult.module.css';

interface CardSearchResultProps {
  card: CardSearchResultData;
  action?: ReactNode;
}

export function CardSearchResult({ card, action }: CardSearchResultProps) {
  return (
    <li className={styles.result}>
      {card.frontImageUrl ? (
        <img className={styles.image} src={card.frontImageUrl} alt={card.name} />
      ) : (
        <span className={styles.image} aria-hidden="true" />
      )}
      <div className={styles.text}>
        <p className={styles.name}>{card.name}</p>
        <p className={styles.line}>{cardSearchLineOf(card)}</p>
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </li>
  );
}
