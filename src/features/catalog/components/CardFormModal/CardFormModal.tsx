import {
  catalogItemTexts,
  draftModalTextsOf,
  draftSavedNotice,
  duplicateModalTextsOf,
  formModalTextsOf,
} from '../../catalog.labels';
import { isDraftCard } from '../../catalog.format';
import { useSaveCard } from '../../catalog.queries';
import type { CardSave } from '../../catalog.schemas';
import type { Card, CatalogNotice } from '../../catalog.types';
import { duplicateOf } from '../../hooks/useCardForm';
import { useConfirmedSave } from '../../hooks/useConfirmedSave';
import { CardForm } from '../CardForm/CardForm';
import { CatalogFormModal } from '../CatalogFormModal/CatalogFormModal';

const texts = catalogItemTexts.card;

interface CardFormModalProps {
  card?: Card;
  source?: Card;
  onClose: () => void;
  onSaved: (notice: CatalogNotice) => void;
}

function modalTextsOf({ card, source }: Pick<CardFormModalProps, 'card' | 'source'>) {
  if (source) return duplicateModalTextsOf(source.name);
  if (card && isDraftCard(card)) return draftModalTextsOf(card.name);
  return formModalTextsOf('card', card?.name);
}

/** Rascunho salvo, carta publicada ou alterações gravadas, conforme o botão usado. */
function noticeOf({ input: { name }, intent }: CardSave, card?: Card): CatalogNotice {
  if (intent === 'DRAFT') return draftSavedNotice(name);
  return card && !isDraftCard(card) ? texts.updated(name) : texts.created(name);
}

function useCardSave(card: Card | undefined, onSaved: CardFormModalProps['onSaved']) {
  const save = useConfirmedSave(useSaveCard(card), (done: CardSave) =>
    onSaved(noticeOf(done, card)),
  );
  const submit = (done: CardSave) =>
    done.intent === 'DRAFT' ? save.saveNow(done) : save.review(done);
  return { save, submit };
}

export function CardFormModal({ card, source, onClose, onSaved }: CardFormModalProps) {
  const { save, submit } = useCardSave(card, onSaved);

  return (
    <CatalogFormModal
      texts={modalTextsOf({ card, source })}
      size="large"
      save={save}
      onClose={onClose}
    >
      {(formId, { reportInvalid, reportWarning }) => (
        <CardForm
          formId={formId}
          card={source ? duplicateOf(source) : card}
          excludeId={card?.id}
          apiError={save.apiError}
          onSubmit={submit}
          onInvalidChange={reportInvalid}
          onWarningChange={reportWarning}
        />
      )}
    </CatalogFormModal>
  );
}
