import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import type { CardSearchResult } from '@/features/collection';

import { collectionCardsTexts as texts } from '../../collection-cards.labels';
import type { CardQuantityChange } from '../../collection-cards.types';
import { useQuantityField } from '../../hooks/useQuantityField';
import { CardQuantityField } from '../CardQuantityField/CardQuantityField';
import styles from './AddCardAction.module.css';

type SaveQuantity = (change: CardQuantityChange) => void;

interface AddCardActionProps {
  card: CardSearchResult;
  isSaving: boolean;
  onAdd: SaveQuantity;
  onUpdateQuantity: SaveQuantity;
}

interface QuantityFormProps {
  card: CardSearchResult;
  initial: number;
  isSaving: boolean;
  onSave: (quantity: number) => void;
  onCancel?: () => void;
}

/** O campo de quantidade com "Adicionar" (CCD036, L4) ou com "Salvar" e "Cancelar" (L10). */
function QuantityForm({ card, initial, isSaving, onSave, onCancel }: QuantityFormProps) {
  const field = useQuantityField(initial);
  const label = onCancel ? texts.save : texts.add;
  return (
    <div className={styles.form}>
      <CardQuantityField label={texts.quantityLabel(card.name)} field={field} />
      <Button
        className={styles.button}
        disabled={isSaving}
        aria-label={onCancel ? undefined : texts.addLabel(card.name)}
        onClick={() => field.submit(onSave)}
      >
        {label}
      </Button>
      {onCancel && (
        <Button variant="secondary" className={styles.button} onClick={onCancel}>
          {texts.cancel}
        </Button>
      )}
    </div>
  );
}

interface InCollectionBadgeProps {
  card: CardSearchResult;
  isSaving: boolean;
  onEdit: () => void;
}

/** O selo do Figma com "Atualizar quantidade" (L5); a carta avulsa fica só com o selo (L11). */
function InCollectionBadge({ card, isSaving, onEdit }: InCollectionBadgeProps) {
  return (
    <div className={styles.inCollection}>
      <span className={styles.badge}>{texts.alreadyInCollection}</span>
      {card.album && (
        <Button
          variant="secondary"
          className={styles.button}
          disabled={isSaving}
          aria-label={texts.updateQuantityLabel(card.name)}
          onClick={onEdit}
        >
          {texts.updateQuantity}
        </Button>
      )}
    </div>
  );
}

interface AlreadyInCollectionProps extends Omit<AddCardActionProps, 'onAdd'> {
  quantity: number;
}

function AlreadyInCollection({
  card,
  quantity,
  isSaving,
  onUpdateQuantity,
}: AlreadyInCollectionProps) {
  const [isEditing, setEditing] = useState(false);
  if (!isEditing) {
    return <InCollectionBadge card={card} isSaving={isSaving} onEdit={() => setEditing(true)} />;
  }
  const save = (quantity: number) => {
    setEditing(false);
    onUpdateQuantity({ cardId: card.id, quantity });
  };
  return (
    <QuantityForm
      card={card}
      initial={quantity}
      isSaving={isSaving}
      onSave={save}
      onCancel={() => setEditing(false)}
    />
  );
}

export function AddCardAction({ card, isSaving, onAdd, onUpdateQuantity }: AddCardActionProps) {
  if (card.inCollection) {
    return (
      <AlreadyInCollection
        card={card}
        quantity={card.inCollection.quantity}
        isSaving={isSaving}
        onUpdateQuantity={onUpdateQuantity}
      />
    );
  }
  return (
    <QuantityForm
      card={card}
      initial={1}
      isSaving={isSaving}
      onSave={(quantity) => onAdd({ cardId: card.id, quantity })}
    />
  );
}
