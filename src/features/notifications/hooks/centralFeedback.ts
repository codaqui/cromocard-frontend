import { createContext, useContext, useState } from 'react';

import type { ToastAction } from '@/components/Toast/Toast';

import { notificationsTexts } from '../notifications.labels';

export interface CentralFeedback {
  message: string;
  tone: 'success' | 'danger' | 'warning';
  action?: ToastAction;
}

export function useFeedback() {
  const [feedback, setFeedback] = useState<CentralFeedback | null>(null);
  return {
    feedback,
    dismiss: () => setFeedback(null),
    succeed: (message: string, action?: ToastAction) =>
      setFeedback({ message, tone: 'success', action }),
    inform: (message: string) => setFeedback({ message, tone: 'warning' }),
    fail: () => setFeedback({ message: notificationsTexts.actionError, tone: 'danger' }),
  };
}

export type FeedbackApi = ReturnType<typeof useFeedback>;

export const CentralFeedbackContext = createContext<FeedbackApi | null>(null);

export function useCentralFeedback(): FeedbackApi {
  const feedback = useContext(CentralFeedbackContext);
  if (!feedback) throw new Error('useCentralFeedback precisa do CentralFeedbackProvider.');
  return feedback;
}
