import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { FormError } from '@/components/FormError/FormError';

import { confirmReceiptTexts as texts } from '../../orders.labels';

interface ConfirmReceiptDialogProps {
  open: boolean;
  isConfirming: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmReceiptDialog({
  open,
  isConfirming,
  errorMessage,
  onConfirm,
  onCancel,
}: ConfirmReceiptDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      variant="compact"
      size="confirm"
      actionsLayout="start"
      title={texts.title}
      message={texts.message}
      cancelLabel={texts.cancel}
      confirmLabel={texts.confirm}
      isConfirming={isConfirming}
      extraFields={<FormError message={errorMessage} />}
      onConfirm={() => onConfirm()}
      onCancel={onCancel}
    />
  );
}
