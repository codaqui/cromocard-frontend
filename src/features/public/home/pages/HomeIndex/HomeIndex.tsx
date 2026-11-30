import { Navigate } from 'react-router';

import { LoadingState } from '@/components/LoadingState/LoadingState';
import { useAuth } from '@/hooks/useAuth';
import { paths } from '@/routes/paths';

import { HomePage } from '../HomePage/HomePage';

export function HomeIndex() {
  const { user, isRestoringSession } = useAuth();

  if (isRestoringSession) return <LoadingState message="Carregando sessão…" />;
  if (user?.role === 'ADMIN') return <Navigate to={paths.backoffice.dashboard} replace />;
  return <HomePage />;
}
