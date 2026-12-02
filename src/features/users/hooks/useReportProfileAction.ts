import { useState } from 'react';

import { useAuth } from '@/hooks/useAuth';

type Overlay = 'none' | 'login' | 'report';

export function useReportProfileAction(profileId: string) {
  const { user } = useAuth();
  const [overlay, setOverlay] = useState<Overlay>('none');
  const [sent, setSent] = useState(false);
  const close = () => setOverlay('none');

  return {
    isOwner: user?.id === profileId,
    overlay,
    sent,
    open: () => setOverlay(user ? 'report' : 'login'),
    close,
    finish: () => {
      close();
      setSent(true);
    },
    dismissSent: () => setSent(false),
  };
}
