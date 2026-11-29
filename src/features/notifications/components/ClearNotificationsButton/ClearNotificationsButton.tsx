import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { Icon } from '@/components/Icon/Icon';
import { Toast } from '@/components/Toast/Toast';

import { useClearCentral } from '../../hooks/useCentralActions';
import { notificationsTexts as t } from '../../notifications.labels';

interface ClearNotificationsButtonProps {
  className?: string;
  total?: number;
}

type ClearCentral = ReturnType<typeof useClearCentral>;

function ClearFeedback({ clear }: { clear: ClearCentral }) {
  return (
    <>
      <ConfirmDialog
        open={clear.confirming}
        title={t.clearTitle}
        message={t.clearMessage}
        confirmLabel={t.clearNotifications}
        cancelLabel={t.cancel}
        tone="danger"
        isConfirming={clear.isPending}
        onConfirm={clear.confirm}
        onCancel={clear.cancel}
      />
      <Toast
        message={clear.feedback?.message ?? null}
        tone={clear.feedback?.tone}
        placement="top"
        onDismiss={clear.dismiss}
      />
    </>
  );
}

export function ClearNotificationsButton({ className, total }: ClearNotificationsButtonProps) {
  const clear = useClearCentral(total);
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={total === undefined}
        onClick={clear.request}
      >
        <Icon name="delete" size={20} />
        {t.clearNotifications}
      </button>
      <ClearFeedback clear={clear} />
    </>
  );
}
