import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import type { ApiError } from '@/lib/api-error';

import { accountSecurityTexts as texts } from '../../auth.labels';
import type { ChangePasswordInput } from '../../auth.schemas';
import { useChangePasswordForm } from '../../hooks/useChangePasswordForm';
import { NewPasswordField } from '../NewPasswordField/NewPasswordField';
import { PasswordField } from '../PasswordField/PasswordField';
import styles from './ChangePasswordDialog.module.css';

const FORM_ID = 'change-password-form';

interface ChangePasswordDialogProps {
  open: boolean;
  isSubmitting: boolean;
  apiError: ApiError | null;
  onClose: () => void;
  onSubmit: (input: ChangePasswordInput) => void;
}

type FormState = ReturnType<typeof useChangePasswordForm>;

function CurrentPassword({ register, errors, currentPasswordIncorrect }: FormState) {
  return (
    <PasswordField
      label={currentPasswordIncorrect ? texts.currentPasswordIncorrect : texts.currentPassword}
      autoComplete="current-password"
      error={currentPasswordIncorrect ? ' ' : errors.currentPassword?.message}
      {...register('currentPassword')}
    />
  );
}

function PasswordFields(form: FormState) {
  return (
    <>
      <CurrentPassword {...form} />
      <NewPasswordField
        label={texts.newPassword}
        password={form.newPassword}
        error={form.errors.newPassword?.message}
        {...form.register('newPassword')}
      />
      <PasswordField
        label={texts.confirmPassword}
        autoComplete="new-password"
        revealable={false}
        error={form.errors.confirmPassword?.message}
        {...form.register('confirmPassword')}
      />
      <FormError message={form.formError} />
    </>
  );
}

function Footer({
  isSubmitting,
  onClose,
}: Pick<ChangePasswordDialogProps, 'isSubmitting' | 'onClose'>) {
  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        {texts.cancel}
      </Button>
      <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
        {isSubmitting ? texts.submitting : texts.submit}
      </Button>
    </>
  );
}

function ChangePasswordForm({
  apiError,
  onSubmit,
}: Pick<ChangePasswordDialogProps, 'apiError' | 'onSubmit'>) {
  const form = useChangePasswordForm(onSubmit, apiError);
  return (
    <form id={FORM_ID} className={styles.form} noValidate onSubmit={form.submit}>
      <p className={styles.rule}>{texts.rule}</p>
      <PasswordFields {...form} />
    </form>
  );
}

export function ChangePasswordDialog({
  open,
  isSubmitting,
  apiError,
  onClose,
  onSubmit,
}: ChangePasswordDialogProps) {
  return (
    <Modal
      open={open}
      title={texts.dialogTitle}
      icon="lock"
      onClose={onClose}
      footer={<Footer isSubmitting={isSubmitting} onClose={onClose} />}
    >
      {open && <ChangePasswordForm apiError={apiError} onSubmit={onSubmit} />}
    </Modal>
  );
}
