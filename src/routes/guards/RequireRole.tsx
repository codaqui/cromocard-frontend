import { Navigate, Outlet, useLocation } from 'react-router';

import { LoadingState } from '@/components/LoadingState/LoadingState';
import { useAuth } from '@/hooks/useAuth';
import { homePathByRole, paths } from '@/routes/paths';
import type { UserRole } from '@/types/authenticated-user';

import { loginPathFor } from './loginRedirect';

interface RequireRoleProps {
  role: UserRole | readonly UserRole[];
}

export function RequireRole({ role }: RequireRoleProps) {
  const { user, isRestoringSession, hasSignedOut, signedOutRedirect } = useAuth();
  const location = useLocation();

  if (isRestoringSession) return <LoadingState message="Carregando sessão…" />;
  if (!user) {
    const target = hasSignedOut ? (signedOutRedirect ?? paths.home) : loginPathFor(location);
    return <Navigate to={target} replace />;
  }
  if (![role].flat().includes(user.role))
    return <Navigate to={homePathByRole[user.role]} replace />;

  return <Outlet />;
}
