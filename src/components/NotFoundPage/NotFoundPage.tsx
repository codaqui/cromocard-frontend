import { Link } from 'react-router';

import { ContentUnavailable } from '@/components/ContentUnavailable/ContentUnavailable';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { useCameFromNotification } from '@/hooks/useCameFromNotification';
import { paths } from '@/routes/paths';

export function NotFoundPage() {
  const fromNotification = useCameFromNotification();
  if (fromNotification) return <ContentUnavailable />;

  return (
    <EmptyState title="Página não encontrada" message="O endereço acessado não existe.">
      <Link to={paths.home}>Voltar para o início</Link>
    </EmptyState>
  );
}
