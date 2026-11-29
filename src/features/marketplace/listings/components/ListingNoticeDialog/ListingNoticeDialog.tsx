import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';

import styles from './ListingNoticeDialog.module.css';

export interface NoticeAction {
  label: string;
  onClick: () => void;
  variant?: 'secondary';
}

interface ListingNoticeDialogProps {
  title: string;
  text?: string;
  actions: NoticeAction[];
  onClose: () => void;
  closable?: boolean;
}

function NoticeActions({ actions }: Pick<ListingNoticeDialogProps, 'actions'>) {
  return (
    <div className={styles.footer}>
      {actions.map(({ label, onClick, variant }) => (
        <Button key={label} variant={variant} onClick={onClick}>
          {label}
        </Button>
      ))}
    </div>
  );
}

export function ListingNoticeDialog({
  title,
  text,
  actions,
  onClose,
  closable = false,
}: ListingNoticeDialogProps) {
  return (
    <Modal
      open
      role="alertdialog"
      title={title}
      variant={closable ? 'default' : 'compact'}
      onClose={onClose}
      footer={<NoticeActions actions={actions} />}
    >
      {text && <p className={styles.text}>{text}</p>}
    </Modal>
  );
}
