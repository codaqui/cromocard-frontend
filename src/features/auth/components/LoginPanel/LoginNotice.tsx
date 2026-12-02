import { Link, useSearchParams } from 'react-router';

import type { ApiError } from '@/lib/api-error';
import { z } from '@/lib/zod';
import {
  ACCOUNT_DELETED_PARAM,
  checkEmailPathFor,
  EMAIL_CONFIRMED_PARAM,
  PASSWORD_CHANGED_PARAM,
  paths,
} from '@/routes/paths';

import { authErrorCodes } from '../../auth.types';
import styles from './LoginPanel.module.css';

interface LoginNoticeProps {
  error: ApiError | null;
  loginIdentifier: string;
  isRestoring: boolean;
  onRestore: () => void;
}

function isEmail(loginIdentifier: string): boolean {
  return z.email().safeParse(loginIdentifier).success;
}

function EmailNotVerifiedNotice({
  message,
  loginIdentifier,
}: {
  message: string;
  loginIdentifier: string;
}) {
  const checkEmailPath = isEmail(loginIdentifier)
    ? checkEmailPathFor(loginIdentifier)
    : paths.checkEmail;

  return (
    <p className={styles.notice} data-tone="warning" role="alert">
      {message}. <Link to={checkEmailPath}>Reenviar confirmação</Link>
    </p>
  );
}

/** Login de conta excluída: a mensagem do frame 1160-561 com o "Reativar conta" (CCD052, R9). */
function AccountDeletedNotice({
  isRestoring,
  onRestore,
}: Omit<LoginNoticeProps, 'error' | 'loginIdentifier'>) {
  return (
    <p className={styles.notice} data-tone="warning" role="alert">
      Esta conta foi excluída. Quer voltar?{' '}
      <button
        type="button"
        className={styles.inlineAction}
        disabled={isRestoring}
        onClick={onRestore}
      >
        Reativar conta
      </button>
      .
    </p>
  );
}

/** Avisos de sucesso que chegam pela URL, na ordem de prioridade. */
const SUCCESS_NOTICES: [string, string][] = [
  [
    ACCOUNT_DELETED_PARAM,
    'Sua conta foi excluída. Para voltar, entre de novo com o mesmo e-mail e reative.',
  ],
  [PASSWORD_CHANGED_PARAM, 'Senha alterada. Entre com a senha nova.'],
  [EMAIL_CONFIRMED_PARAM, 'E-mail confirmado. Agora é só entrar.'],
];

function SuccessNotice() {
  const [searchParams] = useSearchParams();
  const notice = SUCCESS_NOTICES.find(([param]) => searchParams.has(param));
  if (!notice) return null;

  return (
    <p className={styles.notice} data-tone="success" role="status">
      {notice[1]}
    </p>
  );
}

export function LoginNotice({ error, loginIdentifier, isRestoring, onRestore }: LoginNoticeProps) {
  if (error?.code === authErrorCodes.accountDeleted) {
    return <AccountDeletedNotice isRestoring={isRestoring} onRestore={onRestore} />;
  }

  if (error?.code === authErrorCodes.emailNotVerified) {
    return <EmailNotVerifiedNotice message={error.message} loginIdentifier={loginIdentifier} />;
  }

  return error ? null : <SuccessNotice />;
}
