import { Toast } from '@/components/Toast/Toast';
import { AddCardModal, type AddCardModalProps } from '@/features/collection';

import { useCardAdding } from '../../hooks/useCardAdding';
import { AddCardAction } from '../AddCardAction/AddCardAction';

type AddCardToCollectionModalProps = Omit<AddCardModalProps, 'renderAction'>;

/** O modal "Adicionar carta" da CCD021 com a quantidade e o "Adicionar" de cada resultado ligados à coleção (CCD022, CCD036). */
export function AddCardToCollectionModal(props: AddCardToCollectionModalProps) {
  const adding = useCardAdding();
  return (
    <>
      <AddCardModal
        {...props}
        renderAction={(card) => (
          <AddCardAction
            card={card}
            isSaving={adding.savingCardId === card.id}
            onAdd={adding.add}
            onUpdateQuantity={adding.updateQuantity}
          />
        )}
      />
      <Toast
        message={adding.notice?.message ?? null}
        tone={adding.notice?.tone}
        onDismiss={adding.dismissNotice}
      />
    </>
  );
}
