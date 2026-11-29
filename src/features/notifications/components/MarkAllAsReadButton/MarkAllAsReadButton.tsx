import { Icon } from '@/components/Icon/Icon';
import { Toast } from '@/components/Toast/Toast';

import { useMarkAllWithUndo } from '../../hooks/useCentralActions';
import { notificationsTexts } from '../../notifications.labels';

interface MarkAllAsReadButtonProps {
  className?: string;
  unread?: number;
}

export function MarkAllAsReadButton({ className, unread }: MarkAllAsReadButtonProps) {
  const { feedback, dismiss, markAllAsRead } = useMarkAllWithUndo();
  return (
    <>
      <button type="button" className={className} disabled={!unread} onClick={markAllAsRead}>
        <Icon name="doneAll" size={20} />
        {notificationsTexts.markAllAsRead}
      </button>
      <Toast
        message={feedback?.message ?? null}
        tone={feedback?.tone}
        action={feedback?.action}
        placement="top"
        onDismiss={dismiss}
      />
    </>
  );
}
