import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { Icon } from '@/components/Icon/Icon';

import { useClearCentral } from '../../hooks/useCentralActions';
import { notificationsTexts } from '../../notifications.labels';

interface ClearNotificationsButtonProps {
  className?: string;
  total?: number;
}

type ClearCentral = ReturnType<typeof useClearCentral>;

function ClearConfirmation({ clear }: { clear: ClearCentral }) {
  return (
    <ConfirmDialog
      open={clear.confirming}
      title={notificationsTexts.clearTitle}
      message={notificationsTexts.clearMessage}
      confirmLabel={notificationsTexts.clearNotifications}
      cancelLabel={notificationsTexts.cancel}
      tone="danger"
      isConfirming={clear.isPending}
      onConfirm={clear.confirm}
      onCancel={clear.cancel}
    />
  );
}

export function ClearNotificationsButton({ className, total }: ClearNotificationsButtonProps) {
  const clear = useClearCentral(total);
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={total === undefined || clear.isPending}
        onClick={clear.request}
      >
        <Icon name="delete" size={20} />
        {notificationsTexts.clearNotifications}
      </button>
      <ClearConfirmation clear={clear} />
    </>
  );
}
