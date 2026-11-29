import { useIsMutating } from '@tanstack/react-query';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';

import { draftIntentProps } from '../../catalog.intent';
import { catalogKeys } from '../../catalog.queries';
import type { ConfirmedSaveControls } from '../../hooks/useConfirmedSave';
import styles from './CatalogFormModal.module.css';

type SaveControls = ConfirmedSaveControls<never>;

/** Textos do modal, que mudam entre cadastrar e editar (frames 278-3246 e 832-5744). */
export interface CatalogFormModalTexts {
  title: string;
  subtitle: string;
  submitLabel: string;
  note?: string;
  draftLabel?: string;
  /** Nota do rodapé quando o formulário avisa algo sem bloquear, como a possível duplicata. */
  warningNote?: string;
  invalidNote: (count: number) => string;
  confirmMessage: string;
}

/** O formulário avisa quantos campos estão com erro, para o rodapé contar como no Figma. */
export type ReportInvalid = (count: number) => void;

export type ReportWarning = (hasWarning: boolean) => void;

export interface FormReports {
  reportInvalid: ReportInvalid;
  reportWarning: ReportWarning;
}

type ModalSize = 'default' | 'large';

interface CatalogFormModalProps {
  texts: CatalogFormModalTexts;
  size?: ModalSize;
  save: SaveControls;
  onClose: () => void;
  children: (formId: string, reports: FormReports) => ReactNode;
}

interface CatalogFormIds {
  formId: string;
  messageId: string;
  saveId: string;
  confirmId: string;
}

interface CatalogFormActionsProps {
  ids: CatalogFormIds;
  save: SaveControls;
  submitLabel: string;
  draftLabel?: string;
  onClose: () => void;
}

function useCatalogFormIds(isReviewing: boolean): CatalogFormIds {
  const ids = { formId: useId(), messageId: useId(), saveId: useId(), confirmId: useId() };
  const previousStep = useRef(isReviewing);

  useEffect(() => {
    if (previousStep.current === isReviewing) return;
    previousStep.current = isReviewing;
    document.getElementById(isReviewing ? ids.confirmId : ids.saveId)?.focus();
  }, [isReviewing, ids.confirmId, ids.saveId]);

  return ids;
}

function EditStepActions({ ids, save, submitLabel, draftLabel, onClose }: CatalogFormActionsProps) {
  const isBusy = useIsMutating({ mutationKey: catalogKeys.uploads() }) > 0 || save.isSaving;

  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        Cancelar
      </Button>
      {draftLabel && (
        <Button
          variant="secondary"
          type="submit"
          form={ids.formId}
          disabled={isBusy}
          {...draftIntentProps}
        >
          {draftLabel}
        </Button>
      )}
      <Button id={ids.saveId} type="submit" form={ids.formId} disabled={isBusy}>
        <Icon name="checkCircle" size={18} />
        {submitLabel}
      </Button>
    </>
  );
}

function ReviewStepActions({ ids, save }: CatalogFormActionsProps) {
  return (
    <>
      <Button variant="secondary" disabled={save.isSaving} onClick={save.back}>
        Voltar
      </Button>
      <Button
        id={ids.confirmId}
        aria-describedby={ids.messageId}
        disabled={save.isSaving}
        onClick={save.confirm}
      >
        {save.isSaving ? 'Salvando…' : 'Confirmar'}
      </Button>
    </>
  );
}

interface FooterNote {
  note?: string;
  warningNote?: string;
  invalidNote?: string;
}

function noteOf({ note, warningNote, invalidNote }: FooterNote) {
  if (invalidNote) return { text: invalidNote, className: styles.invalidNote };
  if (warningNote) return { text: warningNote, className: styles.warningNote };
  return { text: note, className: styles.note };
}

function CatalogFormFooter({
  note,
  warningNote,
  invalidNote,
  ...actions
}: CatalogFormActionsProps & FooterNote) {
  const Actions = actions.save.isReviewing ? ReviewStepActions : EditStepActions;
  const { text, className } = noteOf({ note, warningNote, invalidNote });

  return (
    <div className={styles.footer}>
      {text && <p className={className}>{text}</p>}
      <div className={styles.actions}>
        <Actions {...actions} />
      </div>
    </div>
  );
}

/** "Corrija os N campos destacados…" ou o aviso no lugar da nota (frames 832-7170 e 832-7887). */
function useFooterNotes(texts: CatalogFormModalTexts) {
  const [invalidCount, setInvalidCount] = useState(0);
  const [hasWarning, setHasWarning] = useState(false);
  const invalidNote = invalidCount > 0 ? texts.invalidNote(invalidCount) : undefined;
  const warningNote = hasWarning ? texts.warningNote : undefined;
  const reports = { reportInvalid: setInvalidCount, reportWarning: setHasWarning };
  return { invalidNote, warningNote, reports };
}

function dialogPropsOf({ title, subtitle }: CatalogFormModalTexts, size: ModalSize) {
  if (size === 'default') return { title, subtitle, variant: 'compact' as const };
  return { title, subtitle, size, variant: 'framed' as const, icon: 'cube' as const };
}

interface FooterSource extends Pick<CatalogFormActionsProps, 'ids' | 'save' | 'onClose'> {
  texts: CatalogFormModalTexts;
  invalidNote?: string;
  warningNote?: string;
}

function footerOf({ texts: { submitLabel, draftLabel, note }, ...rest }: FooterSource) {
  return <CatalogFormFooter {...rest} {...{ submitLabel, draftLabel, note }} />;
}

export function CatalogFormModal({
  texts,
  size = 'default',
  save,
  onClose,
  children,
}: CatalogFormModalProps) {
  const ids = useCatalogFormIds(save.isReviewing);
  const { invalidNote, warningNote, reports } = useFooterNotes(texts);

  return (
    <Modal
      open
      {...dialogPropsOf(texts, size)}
      dismissible={!save.isSaving}
      onClose={onClose}
      footer={footerOf({ texts, ids, save, invalidNote, warningNote, onClose })}
    >
      <div hidden={save.isReviewing}>{children(ids.formId, reports)}</div>
      <p id={ids.messageId} className={styles.confirm} hidden={!save.isReviewing}>
        {texts.confirmMessage}
      </p>
    </Modal>
  );
}
