import { Navigate, Outlet, useLocation } from 'react-router';

import { LoadingState } from '@/components/LoadingState/LoadingState';
import { useAuth } from '@/hooks/useAuth';
import { paths } from '@/routes/paths';

import { loginPathFor } from './loginRedirect';

export function RequireAuth() {
  const { user, isRestoringSession, hasSignedOut, signedOutRedirect } = useAuth();
  const location = useLocation();

  if (isRestoringSession) return <LoadingState message="Carregando sessão…" />;
  if (!user) {
    const target = hasSignedOut ? (signedOutRedirect ?? paths.home) : loginPathFor(location);
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
