import type { FormEventHandler, ReactNode } from 'react';

import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';

import { requestPageLabels as labels } from '../../customer-requests.labels';
import { FieldHeading } from '../RequestSection/RequestSection';
import styles from './RequestForm.module.css';

export function RequestRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}

interface RequestFieldProps {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}

/** Rótulo visível em cima do campo, com o texto ou a ação ao lado. */
export function RequestField({ label, aside, children }: RequestFieldProps) {
  return (
    <div className={styles.field}>
      <FieldHeading label={label} aside={aside} />
      {children}
    </div>
  );
}

export function HashAdornment() {
  return <span className={styles.hash}>#</span>;
}

/** A dica de foto ("Use luz difusa…"). */
export function RequestTip({ text }: { text: string }) {
  return (
    <div className={styles.tip}>
      <Icon name="lightbulbOutline" size={22} />
      <p>
        <strong>{labels.tipTitle}</strong>
        {text}
      </p>
    </div>
  );
}

interface RequestFormShellProps {
  onSubmit: FormEventHandler;
  isSubmitting: boolean;
  errorMessage?: string;
  children: ReactNode;
}

/** O formulário com a barra "Enviar solicitação" e o erro da API acima do botão. */
export function RequestFormShell({
  onSubmit,
  isSubmitting,
  errorMessage,
  children,
}: RequestFormShellProps) {
  return (
    <form className={styles.form} noValidate onSubmit={onSubmit}>
      {children}
      <div className={styles.submitBar}>
        <FormError message={errorMessage} />
        <Button type="submit" className={styles.submit} disabled={isSubmitting}>
          <Icon name="send" size={20} />
          {isSubmitting ? labels.submitting : labels.submit}
        </Button>
      </div>
    </form>
  );
}
