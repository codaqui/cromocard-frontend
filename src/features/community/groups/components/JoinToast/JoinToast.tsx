import { Toast } from '@/components/Toast/Toast';

import type { useJoinGroup } from '../../hooks/useJoinGroup';

export function JoinToast({ joining }: { joining: ReturnType<typeof useJoinGroup> }) {
  return (
    <Toast
      message={joining.notice?.message ?? null}
      tone={joining.notice?.tone}
      onDismiss={joining.dismissNotice}
    />
  );
}
