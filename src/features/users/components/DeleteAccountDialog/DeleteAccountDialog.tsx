import { type FormEvent, useId } from 'react';

import { Button } from '@/components/Button/Button';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';
import { TextField } from '@/components/TextField/TextField';

import { deleteAccountTexts as texts } from '../../users.labels';
import styles from './DeleteAccountDialog.module.css';
import { type DeleteAccountForm, useDeleteAccountForm } from './useDeleteAccountForm';

interface DeleteAccountDialogProps {
  open: boolean;
  onClose: () => void;
}

function DeleteAccountActions({ form, formId }: { form: DeleteAccountForm; formId: string }) {
  return (
    <div className={styles.actions}>
      <Button variant="secondary" onClick={form.close}>
        {texts.cancelButton}
      </Button>
      <Button type="submit" form={formId} variant="danger" disabled={!form.canConfirm}>
        {texts.confirmButton}
      </Button>
    </div>
  );
}

function DeleteAccountFields({ form }: { form: DeleteAccountForm }) {
  return (
    <>
      <p className={styles.consequences}>{texts.consequences}</p>
      <p className={styles.effects}>{texts.effects}</p>
      <p className={styles.badge}>
        <Icon name="lock" size={16} />
        {texts.securityBadge}
      </p>
      <TextField
        label={texts.confirmationLabel}
        type="password"
        autoComplete="current-password"
        value={form.confirmation}
        error={form.errorMessage}
        onChange={(event) => form.setConfirmation(event.target.value)}
      />
      <Checkbox
        label={texts.awareLabel}
        checked={form.aware}
        onChange={(event) => form.setAware(event.target.checked)}
      />
    </>
  );
}

function submitWhenReady(event: FormEvent, form: DeleteAccountForm) {
  event.preventDefault();
  if (form.canConfirm) form.submit();
}

/** Modal "Excluir sua conta?" (CCD052, frame 1160-43273, com os textos neutros da L3). */
export function DeleteAccountDialog({ open, onClose }: DeleteAccountDialogProps) {
  const form = useDeleteAccountForm(onClose);
  const formId = useId();

  return (
    <Modal
      open={open}
      title={texts.dialogTitle}
      onClose={form.close}
      role="alertdialog"
      footer={<DeleteAccountActions form={form} formId={formId} />}
    >
      <form
        id={formId}
        className={styles.form}
        onSubmit={(event: FormEvent) => submitWhenReady(event, form)}
        noValidate
      >
        <DeleteAccountFields form={form} />
      </form>
    </Modal>
  );
}
