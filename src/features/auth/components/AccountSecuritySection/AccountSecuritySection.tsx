import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { Toast } from '@/components/Toast/Toast';

import { accountSecurityTexts as texts } from '../../auth.labels';
import { useChangePassword, usePasswordStatus } from '../../auth.queries';
import type { ChangePasswordInput } from '../../auth.schemas';
import { ChangePasswordDialog } from '../ChangePasswordDialog/ChangePasswordDialog';
import styles from './AccountSecuritySection.module.css';

function PasswordAction({ onOpen }: { onOpen: () => void }) {
  const status = usePasswordStatus();
  if (status.isPending) return null;
  if (status.isError) return <span className={styles.muted}>{texts.loadError}</span>;
  if (!status.data.hasPassword) return <span className={styles.muted}>{texts.googleLinked}</span>;
  return (
    <Button variant="secondary" onClick={onOpen}>
      {texts.changePassword}
    </Button>
  );
}

function useChangePasswordFlow() {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  const mutation = useChangePassword();
  const close = () => {
    mutation.reset();
    setOpen(false);
  };
  const submit = (input: ChangePasswordInput) =>
    mutation.mutate(input, {
      onSuccess: () => {
        close();
        setChanged(true);
      },
    });
  return {
    open,
    changed,
    mutation,
    close,
    submit,
    openDialog: () => setOpen(true),
    dismiss: () => setChanged(false),
  };
}

function PasswordRow({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <h2 id="account-security-title" className={styles.heading}>
        <Icon name="lock" size={20} />
        {texts.title}
      </h2>
      <div className={styles.row}>
        <span className={styles.label}>{texts.passwordLabel}</span>
        <PasswordAction onOpen={onOpen} />
      </div>
    </>
  );
}

export function AccountSecuritySection() {
  const flow = useChangePasswordFlow();
  return (
    <section className={styles.section} aria-labelledby="account-security-title">
      <PasswordRow onOpen={flow.openDialog} />
      <ChangePasswordDialog
        open={flow.open}
        isSubmitting={flow.mutation.isPending}
        apiError={flow.mutation.error}
        onClose={flow.close}
        onSubmit={flow.submit}
      />
      <Toast
        message={flow.changed ? texts.changed : null}
        detail={texts.changedDetail}
        tone="success"
        placement="top"
        onDismiss={flow.dismiss}
      />
    </section>
  );
}
