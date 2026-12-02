import { Button } from '@/components/Button/Button';
import type { CardSearchResult } from '@/features/collection';

import { collectionCardsTexts as texts } from '../../collection-cards.labels';
import styles from './AddCardAction.module.css';

interface AddCardActionProps {
  card: CardSearchResult;
  isAdding: boolean;
  onAdd: (cardId: string) => void;
}

/** "Atualizar quantidade" aparece sem ação até a CCD036, que a liga (R5, L2). */
function AlreadyInCollection() {
  return (
    <div className={styles.inCollection}>
      <span className={styles.badge}>{texts.alreadyInCollection}</span>
      <Button variant="secondary" className={styles.button} disabled>
        {texts.updateQuantity}
      </Button>
    </div>
  );
}

export function AddCardAction({ card, isAdding, onAdd }: AddCardActionProps) {
  if (card.inCollection) return <AlreadyInCollection />;
  return (
    <Button
      className={styles.button}
      disabled={isAdding}
      aria-label={texts.addLabel(card.name)}
      onClick={() => onAdd(card.id)}
    >
      {texts.add}
    </Button>
  );
}
