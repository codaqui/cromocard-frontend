import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { paths } from '@/routes/paths';

export const CONTENT_UNAVAILABLE_TITLE = 'Este conteúdo não está mais disponível.';

export function ContentUnavailable() {
  return (
    <EmptyState title={CONTENT_UNAVAILABLE_TITLE}>
      <Link to={paths.notifications}>Voltar para as notificações</Link>
    </EmptyState>
  );
}
