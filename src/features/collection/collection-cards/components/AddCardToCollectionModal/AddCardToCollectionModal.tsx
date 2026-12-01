import { Toast } from '@/components/Toast/Toast';
import { AddCardModal, type AddCardModalProps } from '@/features/collection';

import { useCardAdding } from '../../hooks/useCardAdding';
import { AddCardAction } from '../AddCardAction/AddCardAction';

type AddCardToCollectionModalProps = Omit<AddCardModalProps, 'renderAction'>;

/** O modal "Adicionar carta" da CCD021 com o "Adicionar" de cada resultado ligado à coleção (R2, R11). */
export function AddCardToCollectionModal(props: AddCardToCollectionModalProps) {
  const adding = useCardAdding();
  return (
    <>
      <AddCardModal
        {...props}
        renderAction={(card) => (
          <AddCardAction
            card={card}
            isAdding={adding.addingCardId === card.id}
            onAdd={adding.add}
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
