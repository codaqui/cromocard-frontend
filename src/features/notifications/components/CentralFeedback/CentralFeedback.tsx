import type { ReactNode } from 'react';

import { Toast } from '@/components/Toast/Toast';

import { CentralFeedbackContext, useFeedback } from '../../hooks/centralFeedback';

export function CentralFeedbackProvider({ children }: { children: ReactNode }) {
  const feedback = useFeedback();
  return (
    <CentralFeedbackContext value={feedback}>
      {children}
      <Toast
        message={feedback.feedback?.message ?? null}
        tone={feedback.feedback?.tone}
        action={feedback.feedback?.action}
        placement="top"
        onDismiss={feedback.dismiss}
      />
    </CentralFeedbackContext>
  );
}
