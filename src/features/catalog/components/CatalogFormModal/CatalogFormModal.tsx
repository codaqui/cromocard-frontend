import { useIsMutating } from '@tanstack/react-query';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';

import { catalogKeys } from '../../catalog.queries';
import type { DuplicateCheck } from '../../catalog.types';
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
  warningNote?: string;
  noDuplicateNote?: string;
  invalidNote: (count: number) => string;
  confirmMessage: string;
}

/** O formulário avisa quantos campos estão com erro, para o rodapé contar como no Figma. */
export type ReportInvalid = (count: number) => void;

export type ReportDuplicateCheck = (check: DuplicateCheck) => void;

export type SubmitDraft = () => void;

export type BindDraft = (submitDraft: SubmitDraft) => void;

export interface FormReports {
  reportInvalid: ReportInvalid;
  reportDuplicateCheck: ReportDuplicateCheck;
  bindDraft: BindDraft;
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
  onDraft: SubmitDraft;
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

interface DraftButtonProps {
  label?: string;
  disabled: boolean;
  onDraft: SubmitDraft;
}

function DraftButton({ label, disabled, onDraft }: DraftButtonProps) {
  if (!label) return null;

  return (
    <Button variant="secondary" disabled={disabled} onClick={onDraft}>
      {label}
    </Button>
  );
}

function EditStepActions(props: CatalogFormActionsProps) {
  const { ids, save, submitLabel, draftLabel, onClose, onDraft } = props;
  const isBusy = useIsMutating({ mutationKey: catalogKeys.uploads() }) > 0 || save.isSaving;

  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        Cancelar
      </Button>
      <DraftButton label={draftLabel} disabled={isBusy} onDraft={onDraft} />
      <Button
        id={ids.saveId}
        type="submit"
        form={ids.formId}
        className={draftLabel ? styles.primaryAction : undefined}
        disabled={isBusy}
      >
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
  noDuplicateNote?: string;
  invalidNote?: string;
}

function noteOf({ note, warningNote, noDuplicateNote, invalidNote }: FooterNote) {
  if (invalidNote) return { text: invalidNote, className: styles.invalidNote };
  if (warningNote) return { text: warningNote, className: styles.warningNote };
  return { text: noDuplicateNote ?? note, className: styles.note };
}

function CatalogFormFooter({
  note,
  warningNote,
  noDuplicateNote,
  invalidNote,
  ...actions
}: CatalogFormActionsProps & FooterNote) {
  const Actions = actions.save.isReviewing ? ReviewStepActions : EditStepActions;
  const { text, className } = noteOf({ note, warningNote, noDuplicateNote, invalidNote });

  return (
    <div className={styles.footer}>
      {text && <p className={className}>{text}</p>}
      <div className={styles.actions}>
        <Actions {...actions} />
      </div>
    </div>
  );
}

function useFooterNotes(texts: CatalogFormModalTexts) {
  const [invalidCount, setInvalidCount] = useState(0);
  const [check, setCheck] = useState<DuplicateCheck>('unchecked');
  const notes = {
    invalidNote: invalidCount > 0 ? texts.invalidNote(invalidCount) : undefined,
    warningNote: check === 'found' ? texts.warningNote : undefined,
    noDuplicateNote: check === 'none' ? texts.noDuplicateNote : undefined,
  };
  const reports = { reportInvalid: setInvalidCount, reportDuplicateCheck: setCheck };
  return { notes, reports };
}

function useDraftBinding() {
  const submitDraftRef = useRef<SubmitDraft>(() => undefined);
  const bindDraft: BindDraft = (submitDraft) => {
    submitDraftRef.current = submitDraft;
  };
  return { bindDraft, onDraft: () => submitDraftRef.current() };
}

function dialogPropsOf({ title, subtitle }: CatalogFormModalTexts, size: ModalSize) {
  if (size === 'default') return { title, subtitle, variant: 'compact' as const };
  return { title, subtitle, size, variant: 'framed' as const, icon: 'cube' as const };
}

interface FooterSource extends Pick<
  CatalogFormActionsProps,
  'ids' | 'save' | 'onClose' | 'onDraft'
> {
  texts: CatalogFormModalTexts;
  notes: Omit<FooterNote, 'note'>;
}

function footerOf({ texts: { submitLabel, draftLabel, note }, notes, ...rest }: FooterSource) {
  return <CatalogFormFooter {...rest} {...notes} {...{ submitLabel, draftLabel, note }} />;
}

export function CatalogFormModal({
  texts,
  size = 'default',
  save,
  onClose,
  children,
}: CatalogFormModalProps) {
  const ids = useCatalogFormIds(save.isReviewing);
  const { notes, reports } = useFooterNotes(texts);
  const { bindDraft, onDraft } = useDraftBinding();

  return (
    <Modal
      open
      {...dialogPropsOf(texts, size)}
      dismissible={!save.isSaving}
      onClose={onClose}
      footer={footerOf({ texts, ids, save, notes, onClose, onDraft })}
    >
      <div hidden={save.isReviewing}>{children(ids.formId, { ...reports, bindDraft })}</div>
      <p id={ids.messageId} className={styles.confirm} hidden={!save.isReviewing}>
        {texts.confirmMessage}
      </p>
    </Modal>
  );
}
