import { useState } from 'react';

import { env } from '@/config/env';

import { useGoogleLogin, useLogin, useRestoreAccount } from '../../auth.queries';
import { authErrorCodes } from '../../auth.types';
import type { LoginInput } from '../../auth.schemas';
import type { AuthSession, RestoreInput } from '../../auth.types';
import { useLoginRedirect } from '../../hooks/useLoginRedirect';
import { GoogleButton } from '../GoogleButton/GoogleButton';
import { LoginForm } from '../LoginForm/LoginForm';
import { LoginNotice } from './LoginNotice';

/** Os erros que viram aviso acima do formulário, e não mensagem do formulário. */
const NOTICE_ERRORS: string[] = [authErrorCodes.emailNotVerified, authErrorCodes.accountDeleted];

function useLoginActions() {
  const loginMutation = useLogin();
  const googleLogin = useGoogleLogin();
  const restoreAccount = useRestoreAccount();
  const redirectAfterLogin = useLoginRedirect();
  const onSuccess = ({ user }: AuthSession) => redirectAfterLogin(user);
  const lastCredentials: RestoreInput | undefined = googleLogin.error
    ? googleLogin.variables
    : loginMutation.variables;

  return {
    isPending: loginMutation.isPending || googleLogin.isPending || restoreAccount.isPending,
    loginIdentifier: loginMutation.variables?.login ?? '',
    error: restoreAccount.error ?? loginMutation.error ?? googleLogin.error,
    submit: (input: LoginInput) => loginMutation.mutate(input, { onSuccess }),
    submitGoogle: (idToken: string, rememberMe: boolean) =>
      googleLogin.mutate({ idToken, rememberMe }, { onSuccess }),
    restore: () => lastCredentials && restoreAccount.mutate(lastCredentials, { onSuccess }),
  };
}

export function LoginPanel() {
  const { isPending, error, loginIdentifier, submit, submitGoogle, restore } = useLoginActions();
  const formError = error && NOTICE_ERRORS.includes(error.code) ? null : error;
  const [rememberMe, setRememberMe] = useState(false);
  const notice = { error, loginIdentifier, isRestoring: isPending, onRestore: restore };

  return (
    <>
      <LoginNotice {...notice} />
      <LoginForm
        isSubmitting={isPending}
        apiError={formError}
        onSubmit={submit}
        onRememberMeChange={setRememberMe}
      />
      {env.GOOGLE_CLIENT_ID && (
        <GoogleButton
          clientId={env.GOOGLE_CLIENT_ID}
          disabled={isPending}
          onCredential={(idToken) => submitGoogle(idToken, rememberMe)}
        />
      )}
    </>
  );
}
