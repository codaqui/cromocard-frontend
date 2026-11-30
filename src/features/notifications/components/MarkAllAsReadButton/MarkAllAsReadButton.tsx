import { Icon } from '@/components/Icon/Icon';

import { useMarkAllWithUndo } from '../../hooks/useCentralActions';
import { notificationsTexts } from '../../notifications.labels';

interface MarkAllAsReadButtonProps {
  className?: string;
  unread?: number;
}

export function MarkAllAsReadButton({ className, unread }: MarkAllAsReadButtonProps) {
  const { isPending, markAllAsRead } = useMarkAllWithUndo();
  return (
    <button
      type="button"
      className={className}
      disabled={!unread || isPending}
      onClick={markAllAsRead}
    >
      <Icon name="doneAll" size={20} />
      {notificationsTexts.markAllAsRead}
    </button>
  );
}
