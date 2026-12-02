import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';

import { mutedStatusText } from '../../group-mute.labels';
import type { GroupMuteState } from '../../group-mute.types';
import { MuteDialogActions } from '../MuteDialogActions/MuteDialogActions';
import styles from './UnmuteGroupDialog.module.css';

export interface UnmuteGroupDialogProps {
  groupName: string;
  state: GroupMuteState;
  isSubmitting: boolean;
  errorMessage?: string;
  onClose: () => void;
  onConfirm: () => void;
}

const DIALOG_LAYOUT = {
  open: true,
  icon: 'notifications',
  size: 'narrow',
  variant: 'dense',
} as const;

export function UnmuteGroupDialog(props: UnmuteGroupDialogProps) {
  const footer = (
    <MuteDialogActions
      confirmLabel="Reativar Notificações"
      isSubmitting={props.isSubmitting}
      onCancel={props.onClose}
      onConfirm={props.onConfirm}
    />
  );
  return (
    <Modal
      {...DIALOG_LAYOUT}
      title="Reativar notificações"
      subtitle={props.groupName}
      onClose={props.onClose}
      footer={footer}
    >
      <p className={styles.status}>{mutedStatusText(props.state, new Date())}</p>
      <p className={styles.notice}>Os alertas do sino deste grupo voltam na hora.</p>
      <FormError message={props.errorMessage} />
    </Modal>
  );
}
