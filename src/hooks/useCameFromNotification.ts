import { useLocation } from 'react-router';

import { isFromNotification } from '@/routes/navigation-state';

export function useCameFromNotification(): boolean {
  const { state } = useLocation() as { state: unknown };
  return isFromNotification(state);
}
